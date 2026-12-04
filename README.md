# DataFlex Language Server
Visual Studio Code extension for the [DataFlex](https://www.dataflex.dev/) programming language.
Provides extensive language support for DataFlex, rich syntax highlighting including semantic highlighting,
code completion for methods, classes, variables, etc., goto definition, method signature and symbol information,
document symbols, and complete workspace indexing.

![screenshot](https://github.com/sonnyfalk/vscode-dataflex/raw/main/screenshot.png)

## Features
- Syntax highlighting with distinct colors for properties, methods, classes, constants etc.
- Code completion for methods, classes, variables, tables and columns, struct members etc.
- Goto definition and peek definition for methods, classes, objects, struct types etc.
- Code lens indicating method overrides.
- Method signature and symbol information on mouse hover, and parameter information when typing a method call. 
- Document symbols for navigation within the document.
- Workspace symbols available for navigation between files across the workspace.

See https://github.com/sonnyfalk/dataflex-lsp/blob/main/doc/features.md for more information.

## Instructions
After installing the extension, open up the root folder of your workspace, such as `C:\DataFlex 26.0 Examples\WebOrderMobile\`.
DataFlex Language Server automatically starts indexing your workspace, including package dependencies.

Note that by default the folder may be opened in `Restricted Mode`. Select `Trust This Folder` to enable DataFlex Language Server for the workspace folder.

If your workspace contains multiple `.sws` workspace files, you can change the active workspace from the bottom left in the Visual Studio Code window.

For questions and issues, see GitHub discussions and issues at https://github.com/sonnyfalk/dataflex-lsp.

## Release Notes
DataFlex Language Server extension provides support for editing DataFlex code and code navigation in Visual Studio Code,
making it easy to use your favorite AI agent with DataFlex code. Compiling and debugging is not yet supported and requires DataFlex Studio.
