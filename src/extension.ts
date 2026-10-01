import * as vscode from "vscode";
import {
  Command,
  ClientCapabilities,
  Executable,
  FeatureState,
  LanguageClient,
  LanguageClientOptions,
  ServerCapabilities,
  ServerOptions,
  StaticFeature,
  TransportKind,
  Disposable,
} from "vscode-languageclient/node";

let client: LanguageClient;
let workspaceFile: vscode.Uri | undefined;

class ApplyEditPreserveSelection implements StaticFeature {
  fillClientCapabilities(capabilities: ClientCapabilities): void {
    if (!capabilities.experimental) {
      capabilities.experimental = {};
    }
    capabilities.experimental.dataFlexApplyEditPreserveSelection = true;
  }

  getState(): FeatureState {
    return { kind: 'static' };
  }

  initialize(capabilities: ServerCapabilities): void {
    client?.onRequest("dataFlex/applyEditPreserveSelection", async (payload) => {
      const { textDocument, edits } = payload;
      const editor = vscode.window.visibleTextEditors.find(e => e.document.uri.toString() === textDocument.uri);
      if (!editor) return false;

      if (textDocument.version != null && editor.document.version !== textDocument.version) {
        return false;
      }

      const savedSelections = editor.selections;
      const success = await editor.edit(editBuilder => {
        for (const edit of edits) {
          const range = new vscode.Range(
            edit.range.start.line, edit.range.start.character,
            edit.range.end.line, edit.range.end.character
          );
          editBuilder.replace(range, edit.newText);
        }
      });
      editor.selections = savedSelections;

      return success;
    });
  }

  clear(): void {
  }
}

class WorkspaceFileSelector implements vscode.Disposable {
  private context: vscode.ExtensionContext;
  private cmd: vscode.Disposable;
  private statusBarItem: vscode.StatusBarItem;

  constructor(context: vscode.ExtensionContext) {
    this.context = context;
    this.cmd = vscode.commands.registerCommand("dataflex.selectWorkspaceFile", async () => {
      await this.selectWorkspaceFile();
    });

    this.statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 0);
    this.statusBarItem.command = "dataflex.selectWorkspaceFile";

    this.updateStatusBar();
    this.statusBarItem.show();
  }

  dispose() {
    this.cmd.dispose();
    this.statusBarItem.dispose();
  }

  async currentWorkspaceFile(): Promise<vscode.Uri | undefined> {
    let setting = this.context.workspaceState.get<string>("dataflex-lsp.workspaceFile");
    let current: vscode.Uri | undefined;
    if (setting != undefined) {
      current = vscode.Uri.parse(setting);
    }
    const files = await this.workspaceFiles();
    if (current != undefined && files.some(u => u.toString() === current?.toString())) {
      return current;
    }

    current = files[0];
    if (current != undefined) {
      this.context.workspaceState.update("dataflex-lsp.workspaceFile", current.toString());
    }
    return current;
  }

  private async selectWorkspaceFile() {
    const files = await this.workspaceFiles();
    const items = files
      .map(uri => ({
        label: vscode.workspace.asRelativePath(uri, false), // just the filename here
        description: undefined,
        uri,
      }));

    const current = await vscode.window.showQuickPick(items, {
      placeHolder: 'Select workspace file',
    });

    if (current != undefined) {
      this.context.workspaceState.update("dataflex-lsp.workspaceFile", current.uri.toString());
      this.updateStatusBar();
      workspaceFile = current.uri;
      client?.restart();
    }
  }

  private async workspaceFiles(): Promise<vscode.Uri[]> {
    const folder = vscode.workspace.workspaceFolders?.[0];
    if (!folder) {
      return [];
    }
    return await vscode.workspace.findFiles(
      new vscode.RelativePattern(folder, '*.sws')
    );
  }

  private async updateStatusBar() {
    let current = await this.currentWorkspaceFile();
    if (current != undefined) {
      this.statusBarItem.text = vscode.workspace.asRelativePath(current, false);
    }
    else {
      this.statusBarItem.text = vscode.workspace.workspaceFolders?.[0]?.name ?? "";
    }
  }
}

// This method is called when your extension is activated
export async function activate(context: vscode.ExtensionContext) {
  let workspaceFileSelector = new WorkspaceFileSelector(context);
  context.subscriptions.push(workspaceFileSelector);

  const path = vscode.Uri.joinPath(
    context.extensionUri,
    "server",
    "dataflex-lsp",
  );

  const executable: Executable = {
    command: path.fsPath,
    transport: TransportKind.stdio,
  };
  const serverOptions: ServerOptions = executable;

  workspaceFile = await workspaceFileSelector.currentWorkspaceFile();
  const clientOptions: LanguageClientOptions = {
    documentSelector: [{ scheme: "file", language: "dataflex" }],
    initializationOptions: () => ({ workspaceFile: workspaceFile?.fsPath })
  };

  client = new LanguageClient(
    "DataFlex Language Server",
    serverOptions,
    clientOptions,
  );

  client.registerFeature(new ApplyEditPreserveSelection());
  client.start();
}

// This method is called when your extension is deactivated
export function deactivate() { }
