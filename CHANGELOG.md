# Change Log

## 1.0.1 - 12/17/2026
#### New
- Goto definition and code completion support for view activation methods defined via `Deferred_View` and `Activate_View`.
- Now also indexing `.nui` and `.utl` file extensions by default.
- Support for user defined DataFlex file extension mappings, via VSCode `files.associations` setting.

## 1.0.0 - 12/03/2026
#### New
- New workspace file selector in the status bar allows selecting the active .sws workspace file.
- Code completion for `Use` statements now lists files and folders in makepath, allowing subfolders such as `Use WebUI\cWebView.pkg`.
- Code completion for `Use` statements with subfolders now recursively finds matching files, so typing `Use cWebView` completes to `Use WebUI\cWebView.pkg`.
- Support for auto-correcting case of command keywords while typing, e.g. `If`, `For`.
- New support for code completion, goto definition etc. with `Entity` related commands.
- New support for code completion and goto definition with `Entity` field references on `Self` and DD object references.
- Workspace symbol lookups now use fuzzy matching.

## 0.8.10 - 09/27/2026
#### New
- Indexer now supports multiple classes and other symbols with the same name in different files.
- Indexer now respects `AppSrc` and `DDSrc` paths instead of indexing everything recursively in the workspace folder.
- All package dependency information is now collected using `df-cli`, so all the appropriate dependencies are indexed correctly. 

#### Fixed
- Fixed a problem recognizing and indexing functions/procedures marked as `Desktop`.

## 0.8.9 - 09/06/2026
#### New
- New setting to control whether to fetch package dependencies. The default is `Auto` which will fetch package dependencies when opening workspace with DataFlex version >= 26.
- Parameter info and 'hover' support for system (expression evaluator) functions.
- Now indexing file-level and global procedures/functions, so they show up in code completion etc.
- Now indexing `External_Function` declarations, so they show up in code completion etc.

#### Fixed
- Fixed a bug related to pasting lines with a trailing newline, causing out-of-sync syntax highlighting and other codesense problems.
- Fixed an issue with unnecessary redundant indexing after lots of files changed on disk, e.g. after 'git pull'. It now re-indexes each modified file only once.
- Fixed a bug in the document outline related to the order of struct members.
- Fixed a problem with indexing function parameters split across multiple lines, resulting in missing parameters in parameter info and 'hover'.

## 0.8.8 - 08/19/2026

#### Fixed
- Fixed an issue when opening a folder with no .sws file, which would incorrectly index everything from the parent folder.

## 0.8.7 - 08/17/2026

#### Fixed
- Fixed an issue with occasional hangs due to deadlock accessing the index. Often seen as non-responsive code completion etc.
- Fixed an issue with auto-close scope initiated on last line of file.
- Fixed a parsing issue with metadata tags between struct members. - Contributed by @MuhsinIniteamBE (https://github.com/sonnyfalk/tree-sitter-dataflex/pull/1)
- Index files with uppercase or mixed-case extensions. - Contributed by @MuhsinIniteamBE (https://github.com/sonnyfalk/dataflex-lsp/pull/4)
- Match workspace symbol queries case-insensitively. - Contributed by @MuhsinIniteamBE (https://github.com/sonnyfalk/dataflex-lsp/pull/6)
- Match the .sws workspace file extension case-insensitively, and accept object based json project entries. Contributed by @MuhsinIniteamBE (https://github.com/sonnyfalk/dataflex-lsp/pull/5)
- Fixed an issue with syntax highlighting after Danish letters are used. (https://github.com/sonnyfalk/dataflex-lsp/issues/7)

## 0.8.6 - 08/03/2026
#### New
- Now runs `df-cli config` to fetch package dependencies when opening workspace. It searches for df-cli in the path, followed by installed DataFlex versions. On macOS it currently only looks in the path.
- Fetches project specific makepath and toolchain if `df-cli` supports `--json` output flag.
- Code completion ranking, sorting the code completion list with the following order:
    - Prioritizing local variables and relevant enum values matching associated `EnumList` meta tag.
    - Prioritizing likely commands based on context, Get, Set, Send, Move etc.
    - Prioritizing object references with local objects in the same file first, then other top level objects, followed by all other objects.

## 0.8.5 - 07/19/2026
#### New
- Support for methods and properties with embedded dot, e.g. `Procedure Private.Find_Records`. This includes indexing, syntax highlighting, goto definition, and code completion.

#### Fixed
- Fixed a problem with parsing/indexing classes with incorrectly terminated `For` loop, by relaxing the rules to allow for `End` in addition to `Loop`.
- Fixed a problem with parsing `Get` statement result/destination variable, not properly handling array / struct member access.
- Fixed minor parsing issues with negative number literals, `Define` declarations using icode arguments, metadata tags using `+=`, `#ifdef` directives, unary `&`, etc.

## 0.8.4 - 07/13/2026
#### New
- Support for re-indexing externally modified files, e.g. from `git pull`.
- Updating the index from renamed, deleted, and newly created files.
- Support for indexing package references and non-package manager style libraries

#### Fixed
- Fixed a problem with code completion and goto definition for `Deferred_View`.
- Fixed a problem with saving the index when the `IdeSrc` folder is missing.

## 0.8.3 - 07/05/2026
#### New
- Code completion for overriding method after `Procedure` or `Function`.
- Now reporting indexing progress when opening a workspace.
- Goto definition and code completion for parameter types, variable, and property declarations.
- Goto definition and hover support for `table` references

#### Fixed
- Fixed a bug where global procedures and functions didn't parse out correctly, missing the first parameter type.

## 0.8.2 - 06/27/2026
#### New
- Goto definition and code completion for Use statements.
- Enhanced `hover` support with brief documentation slice based on `Description` metadata tag.

#### Fixed
- Fixed a bug where the LSP server would hang, displaying infinite "processing..." message in the VSCode UI.

## 0.8.1 - 06/01/2026

- Initial release
- Syntax highlighting with distinct colors for properties, methods, classes, constants etc.
- Code completion for methods, classes, variables, tables and columns, struct members etc.
- Goto definition and peek definition for methods, classes, objects, struct types etc.
- Code lens indicating method overrides.
- Method signature and symbol information on mouse hover, and parameter information when typing a method call. 
- Document symbols for navigation within the document.
- Workspace symbols available for navigation between files across the workspace.
