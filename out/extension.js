"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const node_1 = require("vscode-languageclient/node");
let client;
let workspaceFile;
class ApplyEditPreserveSelection {
    fillClientCapabilities(capabilities) {
        if (!capabilities.experimental) {
            capabilities.experimental = {};
        }
        capabilities.experimental.dataFlexApplyEditPreserveSelection = true;
    }
    getState() {
        return { kind: 'static' };
    }
    initialize(capabilities) {
        client?.onRequest("dataFlex/applyEditPreserveSelection", async (payload) => {
            const { textDocument, edits } = payload;
            const editor = vscode.window.visibleTextEditors.find(e => e.document.uri.toString() === textDocument.uri);
            if (!editor)
                return false;
            if (textDocument.version != null && editor.document.version !== textDocument.version) {
                return false;
            }
            const savedSelections = editor.selections;
            const success = await editor.edit(editBuilder => {
                for (const edit of edits) {
                    const range = new vscode.Range(edit.range.start.line, edit.range.start.character, edit.range.end.line, edit.range.end.character);
                    editBuilder.replace(range, edit.newText);
                }
            });
            editor.selections = savedSelections;
            return success;
        });
    }
    clear() {
    }
}
class WorkspaceFileSelector {
    context;
    cmd;
    statusBarItem;
    constructor(context) {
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
    async currentWorkspaceFile() {
        let setting = this.context.workspaceState.get("dataflex-lsp.workspaceFile");
        let current;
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
    async selectWorkspaceFile() {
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
    async workspaceFiles() {
        const folder = vscode.workspace.workspaceFolders?.[0];
        if (!folder) {
            return [];
        }
        return await vscode.workspace.findFiles(new vscode.RelativePattern(folder, '*.sws'));
    }
    async updateStatusBar() {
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
async function activate(context) {
    let workspaceFileSelector = new WorkspaceFileSelector(context);
    context.subscriptions.push(workspaceFileSelector);
    const path = vscode.Uri.joinPath(context.extensionUri, "server", "dataflex-lsp");
    const executable = {
        command: path.fsPath,
        transport: node_1.TransportKind.stdio,
    };
    const serverOptions = executable;
    workspaceFile = await workspaceFileSelector.currentWorkspaceFile();
    const clientOptions = {
        documentSelector: [{ scheme: "file", language: "dataflex" }],
        initializationOptions: () => ({ workspaceFile: workspaceFile?.fsPath })
    };
    client = new node_1.LanguageClient("DataFlex Language Server", serverOptions, clientOptions);
    client.registerFeature(new ApplyEditPreserveSelection());
    client.start();
}
// This method is called when your extension is deactivated
function deactivate() { }
//# sourceMappingURL=extension.js.map