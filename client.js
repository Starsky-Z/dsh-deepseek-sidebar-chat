window.__ModuleLoader__.load({
  id: '@Starsky-Z/dsh-deepseek-sidebar-chat',
  factory(require) {
    const React = require('react');
    const ReactDOM = require('react-dom');
    const h = React.createElement;
    const { useCallback, useEffect, useId, useMemo, useRef, useState } = React;
    const createPortal = ReactDOM.createPortal;

    const NS = 'deepseekWeb';
    const TAB_ID = '@Starsky-Z/dsh-deepseek-sidebar-chat';
    const TAB_KIND = 'deepseek-sidebar-chat';
    const DEEPSEEK_URL = 'https://chat.deepseek.com/';
    // DeepSeek 网页端检测 UA 中的 Electron 标记后会弹出“使用环境异常”提示，这里仅移除该标记。
    const GUEST_USER_AGENT = (() => {
      try {
        const raw = String((globalThis.navigator && globalThis.navigator.userAgent) || '');
        const cleaned = raw.replace(/\s*Electron\/[^\s]+/gi, '').trim();
        return cleaned && !/electron/i.test(cleaned) ? cleaned : raw;
      } catch {
        return '';
      }
    })();
    const SESSION_MARKDOWN_ROUTE = '/api/session.markdown';
    // Keep this route in sync with ROUTE_PATH in index.js.
    const WEBSITE_SESSION_ROUTE = '/api/deepseek-sidebar-chat/session';
    // Wire protocol version expected by the dsh-deepseek-chat remote endpoint.
    const DSH_DEEPSEEK_CHAT_PROTOCOL_VERSION = '0.3.0';
    const AUTO_OPEN_KEY = 'dsh-deepseek-sidebar-chat.auto-opened.v1';
    const SHARED_WEBSITE_KEY_PREFIX = 'dsh-deepseek-chat:website:';
    const PLUGIN_WEBSITE_KEY = 'plugin:@Starsky-Z/dsh-deepseek-sidebar-chat:website';
    const MAX_FILE_BYTES = 32 * 1024 * 1024;
    const MAX_FOLDER_UPLOAD_FILES = 50;
    const UPLOAD_CHUNK_BYTES = 512 * 1024;
    const SKIP_DIRECTORIES = new Set([
      '.git', '.hg', '.svn', '.next', '.pnpm-store', '.turbo', '.yarn', '.venv',
      'node_modules', 'venv', '__pycache__', 'dist', 'build', 'coverage',
    ]);
    const FALLBACK_UPLOAD_EXTENSIONS = [
      '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.txt', '.md', '.markdown',
      '.csv', '.tsv', '.rtf', '.odt', '.ods', '.odp', '.epub', '.mobi', '.azw3', '.h5', '.hdf',
      '.html', '.htm', '.xml', '.json', '.yaml', '.yml', '.js', '.mjs', '.cjs', '.jsx', '.ts',
      '.tsx', '.py', '.java', '.c', '.cpp', '.h', '.hpp', '.cs', '.go', '.rs', '.rb', '.php',
      '.sh', '.bat', '.cmd', '.ps1', '.sql', '.css', '.scss', '.less', '.vue', '.svelte', '.log',
      '.ini', '.conf', '.toml', '.tex', '.latex', '.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp',
      '.svg', '.heic', '.heif', '.tif', '.tiff', '.ico', '.avif',
    ];
    const IMAGE_EXTENSIONS = new Set([
      '.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp', '.svg', '.heic', '.heif', '.tif', '.tiff',
      '.ico', '.avif',
    ]);
    const MIME_BY_EXTENSION = {
      '.pdf': 'application/pdf', '.doc': 'application/msword',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      '.xls': 'application/vnd.ms-excel',
      '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      '.ppt': 'application/vnd.ms-powerpoint',
      '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      '.txt': 'text/plain', '.md': 'text/markdown', '.markdown': 'text/markdown', '.csv': 'text/csv',
      '.tsv': 'text/tab-separated-values', '.html': 'text/html', '.htm': 'text/html',
      '.xml': 'application/xml', '.json': 'application/json', '.yaml': 'application/yaml',
      '.yml': 'application/yaml', '.js': 'text/javascript', '.mjs': 'text/javascript',
      '.cjs': 'text/javascript', '.jsx': 'text/javascript', '.ts': 'text/typescript',
      '.tsx': 'text/typescript', '.py': 'text/x-python', '.java': 'text/x-java-source',
      '.c': 'text/x-c', '.cpp': 'text/x-c++', '.h': 'text/x-c', '.hpp': 'text/x-c++',
      '.cs': 'text/x-csharp', '.go': 'text/x-go', '.rs': 'text/x-rust', '.rb': 'text/x-ruby',
      '.php': 'text/x-php', '.sh': 'application/x-sh', '.bat': 'text/plain', '.cmd': 'text/plain',
      '.ps1': 'text/plain', '.sql': 'text/x-sql', '.css': 'text/css', '.scss': 'text/x-scss',
      '.less': 'text/x-less', '.vue': 'text/plain', '.svelte': 'text/plain', '.log': 'text/plain',
      '.ini': 'text/plain', '.conf': 'text/plain', '.toml': 'application/toml', '.tex': 'text/plain',
      '.latex': 'text/plain', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
      '.webp': 'image/webp', '.gif': 'image/gif', '.bmp': 'image/bmp', '.svg': 'image/svg+xml',
      '.heic': 'image/heic', '.heif': 'image/heif', '.tif': 'image/tiff', '.tiff': 'image/tiff',
      '.ico': 'image/x-icon', '.avif': 'image/avif',
    };

    const zh = {
      'tab.title': 'DeepSeek 网页',
      'guide.title': 'DeepSeek 网页',
      'guide.description': '在右侧栏使用 DeepSeek 在线聊天',
      'actions.aria': 'DeepSeek 网页操作',
      'action.importContext': '导入会话上下文',
      'action.importFiles': '导入工作区文件',
      'action.importReply': '导入最后一条回复',
      'action.refresh': '刷新网页',
      'float.open': '在右侧浮动打开 DeepSeek 网页',
      'float.close': '关闭浮动窗口',
      'web.aria': 'DeepSeek 网页聊天',
      'web.loading': '正在加载 DeepSeek…',
      'web.loadErrorTitle': 'DeepSeek 网页加载失败',
      'web.loadErrorHint': '请检查网络后重试。',
      'web.retry': '重试',
      'web.desktopOnlyTitle': 'DeepSeek 网页聊天需要 DSH 桌面端',
      'web.desktopOnlyDescription': '桌面端会在右侧栏内嵌 chat.deepseek.com；Web 端可在外层浏览器打开。',
      'web.openExternal': '在浏览器中打开',
      'modal.close': '关闭',
      'context.title': '导入会话上下文',
      'context.description': '选择要导入的对话轮次。默认只保留用户消息和最终回复，过程内容会被移除；可在底部一键全选过程内容，或在每轮右侧单独勾选。所选内容会生成 Markdown 文件上传，不写入输入框。',
      'context.loading': '正在读取当前会话的原生 Markdown 导出…',
      'context.empty': '当前会话没有可导入的对话轮次。',
      'context.loadFailed': '读取会话上下文失败：{message}',
      'context.round': '第 {n} 轮',
      'context.selectRound': '选择第 {n} 轮',
      'context.user': '用户',
      'context.assistant': '助手',
      'context.process': '过程内容',
      'context.processRound': '第 {n} 轮过程内容',
      'context.processAll': '全选过程内容',
      'context.clearProcessAll': '取消全选过程内容',
      'context.processToggle': '过程 {count} 条',
      'context.noAssistant': '暂无助手回复',
      'context.userChars': '用户 {count} 字',
      'context.assistantChars': '助手 {count} 字',
      'context.selectAll': '全选',
      'context.clearAll': '取消全选',
      'context.selectedCount': '已选 {selected}/{total} 轮',
      'context.import': '上传 Markdown 文件',
      'context.importing': '正在上传…',
      'context.imported': '已将 {count} 轮上下文转为 Markdown 文件并上传：{name}',
      'context.importFailed': '上传失败：{message}',
      'context.tooLarge': '所选上下文超过 {size}，无法生成上传文件',
      'context.fileName': 'dsh-session-context-{stamp}.md',
      'context.cancel': '取消',
      'context.retry': '重试',
      'files.title': '导入工作区文件',
      'files.description': '以下文件符合 DeepSeek 支持的上传格式。点击“上传”，或把文件拖到右侧 DeepSeek 网页区域释放。',
      'files.loading': '正在扫描工作区文件…',
      'files.empty': '当前工作区没有 DeepSeek 支持上传的文件。',
      'files.count': '{count} 个可上传文件',
      'files.dirCount': '{count} 个文件',
      'files.upload': '上传',
      'files.uploading': '上传中…',
      'files.uploaded': '已添加',
      'files.retry': '重试',
      'files.uploadAria': '上传 {name}',
      'files.uploadFolderAria': '上传文件夹 {name}',
      'files.dragHint': '拖到右侧 DeepSeek 网页，或点击上传',
      'files.releaseToUpload': '释放以上传到 DeepSeek',
      'files.loadFailed': '读取工作区文件失败：{message}',
      'files.close': '关闭',
      'toast.fileUploaded': '已添加到 DeepSeek：{name}',
      'toast.fileUploadFailed': '上传失败：{name}（{message}）',
      'toast.folderUploaded': '已将文件夹“{name}”的 {count} 个文件添加到 DeepSeek',
      'toast.folderUploadFailed': '文件夹“{name}”有 {failed} 个文件上传失败',
      'toast.folderTooLarge': '文件夹“{name}”内有 {count} 个文件，超过 {limit} 个上限，未上传',
      'toast.replyImported': '已导入最后一条回复到工作区输入框',
      'toast.replyImportedFallback': '已导入网页渲染后的回复文本到工作区输入框',
      'toast.replyFailed': '读取最后一条回复失败：{message}',
      'toast.replyEmpty': '最后一条回复内容为空',
      'toast.composerUnavailable': '当前没有可用的工作区输入框',
      'toast.webNotReady': 'DeepSeek 网页尚未就绪',
      'toast.timeout': 'DeepSeek 网页响应超时',
      'toast.noComposer': '请先在右侧 DeepSeek 网页登录并打开聊天输入框',
      'toast.noReply': '网页中没有可导入的助手回复',
      'toast.noFileInput': 'DeepSeek 网页未提供上传控件，请先登录',
      'toast.uploadFailed': 'DeepSeek 网页拒绝了文件上传',
      'toast.unsupportedFormat': 'DeepSeek 不接受该文件格式',
      'toast.fileTooLarge': '文件超过 {size}，无法读取',
      'toast.requestFailed': '请求失败，请稍后重试',
      'toast.unknownError': '未知错误',
    };
    const en = {
      'tab.title': 'DeepSeek web',
      'guide.title': 'DeepSeek web',
      'guide.description': 'Chat with DeepSeek in the right Sidebar',
      'actions.aria': 'DeepSeek web actions',
      'action.importContext': 'Import session context',
      'action.importFiles': 'Import workspace files',
      'action.importReply': 'Import last reply',
      'action.refresh': 'Refresh page',
      'float.open': 'Open DeepSeek web as a floating window',
      'float.close': 'Close floating window',
      'web.aria': 'DeepSeek web chat',
      'web.loading': 'Loading DeepSeek…',
      'web.loadErrorTitle': 'DeepSeek web failed to load',
      'web.loadErrorHint': 'Check your network and try again.',
      'web.retry': 'Retry',
      'web.desktopOnlyTitle': 'DeepSeek web chat requires DSH Desktop',
      'web.desktopOnlyDescription': 'Desktop embeds chat.deepseek.com in the right Sidebar; on Web you can open it in the browser.',
      'web.openExternal': 'Open in browser',
      'modal.close': 'Close',
      'context.title': 'Import session context',
      'context.description': 'Choose the turns to import. By default only user messages and final replies are kept; process content is removed. Select it with the bottom button or per turn. The selection is uploaded as a Markdown file, not written to the composer.',
      'context.loading': 'Reading the native Markdown export of this session…',
      'context.empty': 'This session has no importable conversation turns.',
      'context.loadFailed': 'Could not read session context: {message}',
      'context.round': 'Turn {n}',
      'context.selectRound': 'Select turn {n}',
      'context.user': 'User',
      'context.assistant': 'Assistant',
      'context.process': 'Process content',
      'context.processRound': 'Process content for turn {n}',
      'context.processAll': 'Select all process content',
      'context.clearProcessAll': 'Clear all process content',
      'context.processToggle': 'Process {count}',
      'context.noAssistant': 'No assistant reply',
      'context.userChars': 'User {count} chars',
      'context.assistantChars': 'Assistant {count} chars',
      'context.selectAll': 'Select all',
      'context.clearAll': 'Clear all',
      'context.selectedCount': '{selected}/{total} turns selected',
      'context.import': 'Upload Markdown file',
      'context.importing': 'Uploading…',
      'context.imported': 'Converted {count} turns to a Markdown file and uploaded it: {name}',
      'context.importFailed': 'Upload failed: {message}',
      'context.tooLarge': 'The selected context exceeds {size} and cannot be uploaded',
      'context.fileName': 'dsh-session-context-{stamp}.md',
      'context.cancel': 'Cancel',
      'context.retry': 'Retry',
      'files.title': 'Import workspace files',
      'files.description': 'These files use upload formats that DeepSeek supports. Click Upload, or drag a file onto the DeepSeek page on the right.',
      'files.loading': 'Scanning workspace files…',
      'files.empty': 'No files in this workspace use an upload format supported by DeepSeek.',
      'files.count': '{count} uploadable files',
      'files.dirCount': '{count} files',
      'files.upload': 'Upload',
      'files.uploading': 'Uploading…',
      'files.uploaded': 'Added',
      'files.retry': 'Retry',
      'files.uploadAria': 'Upload {name}',
      'files.uploadFolderAria': 'Upload folder {name}',
      'files.dragHint': 'Drag onto the DeepSeek page on the right, or click Upload',
      'files.releaseToUpload': 'Drop to upload to DeepSeek',
      'files.loadFailed': 'Could not read workspace files: {message}',
      'files.close': 'Close',
      'toast.fileUploaded': 'Added to DeepSeek: {name}',
      'toast.fileUploadFailed': 'Upload failed: {name} ({message})',
      'toast.folderUploaded': 'Added {count} files from folder "{name}" to DeepSeek',
      'toast.folderUploadFailed': '{failed} files in folder "{name}" failed to upload',
      'toast.folderTooLarge': 'Folder "{name}" has {count} files, exceeding the {limit}-file limit; nothing was uploaded',
      'toast.replyImported': 'Imported the last reply into the workspace composer',
      'toast.replyImportedFallback': 'Imported the rendered reply text into the workspace composer',
      'toast.replyFailed': 'Could not read the last reply: {message}',
      'toast.replyEmpty': 'The last reply is empty',
      'toast.composerUnavailable': 'No workspace composer is available',
      'toast.webNotReady': 'The DeepSeek page is not ready yet',
      'toast.timeout': 'The DeepSeek page timed out',
      'toast.noComposer': 'Sign in on the DeepSeek page on the right and open its chat composer first',
      'toast.noReply': 'There is no assistant reply to import on the page',
      'toast.noFileInput': 'The DeepSeek page has no upload control yet; sign in first',
      'toast.uploadFailed': 'The DeepSeek page rejected the file upload',
      'toast.unsupportedFormat': 'DeepSeek does not accept this file format',
      'toast.fileTooLarge': 'The file exceeds {size} and cannot be read',
      'toast.requestFailed': 'Request failed, please try again later',
      'toast.unknownError': 'Unknown error',
    };

    const CSS_TEXT = `
      .dsw-root {
        position: relative;
        display: flex;
        flex: 1 1 auto;
        flex-direction: column;
        height: 100%;
        min-width: 0;
        min-height: 0;
        overflow: hidden;
        color: var(--dsw-alias-label-primary);
        background: var(--dsw-alias-bg-base);
      }
      .dsw-stage {
        position: relative;
        display: flex;
        flex: 1 1 auto;
        min-width: 0;
        min-height: 0;
      }
      .dsw-webview {
        display: flex;
        flex: 1 1 auto;
        width: 100%;
        height: 100%;
        min-width: 0;
        min-height: 0;
        border: 0;
        background: var(--dsw-alias-bg-base);
      }
      .dsw-overlay {
        position: absolute;
        inset: 0;
        z-index: 2;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 12px;
        padding: 24px;
        color: var(--dsw-alias-label-secondary);
        text-align: center;
        background: var(--dsw-alias-bg-base);
      }
      .dsw-overlay-label {
        margin: 0;
        font-size: 13px;
        line-height: 20px;
      }
      .dsw-error-card {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        max-width: 340px;
        padding: 18px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 14px;
        background: var(--dsw-alias-bg-layer-2);
        box-shadow: 0 10px 28px color-mix(in srgb, var(--dsw-alias-label-primary) 12%, transparent);
      }
      .dsw-error-title {
        font-size: 14px;
        font-weight: 500;
        line-height: 20px;
        color: var(--dsw-alias-label-primary);
      }
      .dsw-error-hint {
        margin: 0;
        font-size: 12px;
        line-height: 18px;
      }
      .dsw-error-detail {
        max-width: 100%;
        overflow-wrap: anywhere;
        color: var(--dsw-alias-label-secondary);
        font-size: 11px;
        line-height: 16px;
      }
      .dsw-progress {
        position: absolute;
        top: 0;
        right: 0;
        left: 0;
        z-index: 4;
        height: 2px;
        overflow: hidden;
        background: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent);
      }
      .dsw-progress::after {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 36%;
        content: '';
        background: var(--dsw-alias-brand-primary);
        animation: dsw-progress 1.15s ease-in-out infinite;
      }
      .dsw-spinner {
        display: inline-block;
        flex: none;
        width: 16px;
        height: 16px;
        border: 2px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 24%, transparent);
        border-top-color: var(--dsw-alias-brand-primary);
        border-radius: 50%;
        animation: dsw-spin 0.8s linear infinite;
      }
      .dsw-spinner-small {
        width: 12px;
        height: 12px;
        border-width: 1.5px;
      }
      .dsw-fab-bar {
        position: absolute;
        top: 0;
        left: 50%;
        z-index: 5;
        display: flex;
        flex-direction: row;
        align-items: center;
        justify-content: center;
        gap: 4px;
        box-sizing: border-box;
        width: 46px;
        height: 18px;
        padding: 0;
        overflow: hidden;
        border: 1px solid var(--dsw-alias-border-l1);
        border-top: 0;
        border-radius: 0 0 18px 18px;
        background: color-mix(in srgb, var(--dsw-alias-bg-overlay) 70%, transparent);
        box-shadow: 0 6px 20px color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent);
        opacity: 0.78;
        transform: translateX(-50%);
        backdrop-filter: blur(6px);
        transition: width 0.18s ease, height 0.18s ease, padding 0.18s ease, border-radius 0.18s ease, opacity 0.18s ease, background 0.18s ease;
      }
      .dsw-fab-bar::before {
        position: absolute;
        top: 6px;
        left: 50%;
        width: 18px;
        height: 3px;
        border-radius: 999px;
        background: color-mix(in srgb, var(--dsw-alias-label-primary) 35%, transparent);
        content: '';
        transform: translateX(-50%);
        transition: opacity 0.12s ease;
      }
      .dsw-fab-bar:hover,
      .dsw-fab-bar:has(.dsw-fab:focus-visible) {
        width: 160px;
        height: 46px;
        padding: 5px;
        overflow: visible;
        border-top: 1px solid var(--dsw-alias-border-l1);
        border-radius: 22px;
        background: var(--dsw-alias-bg-overlay);
        opacity: 1;
      }
      .dsw-fab-bar:hover::before,
      .dsw-fab-bar:has(.dsw-fab:focus-visible)::before {
        opacity: 0;
      }
      .dsw-fab-bar:hover .dsw-fab,
      .dsw-fab-bar:has(.dsw-fab:focus-visible) .dsw-fab {
        opacity: 1;
        pointer-events: auto;
      }
      .dsw-fab {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 34px;
        height: 34px;
        padding: 0;
        border: 0;
        border-radius: 50%;
        color: var(--dsw-alias-label-secondary);
        background: transparent;
        cursor: pointer;
        opacity: 0;
        pointer-events: none;
        transition: color 0.15s ease, background 0.15s ease, opacity 0.15s ease;
      }
      .dsw-fab::after {
        position: absolute;
        top: calc(100% + 9px);
        left: 50%;
        z-index: 10;
        padding: 4px 8px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 8px;
        color: var(--dsw-alias-label-primary);
        background: var(--dsw-alias-bg-overlay);
        box-shadow: 0 6px 18px color-mix(in srgb, var(--dsw-alias-label-primary) 16%, transparent);
        content: attr(data-label);
        font-size: 12px;
        line-height: 18px;
        white-space: nowrap;
        visibility: hidden;
        opacity: 0;
        pointer-events: none;
        transform: translateX(-50%) translateY(-2px);
        transition: opacity 0.12s ease, transform 0.12s ease, visibility 0.12s;
      }
      @media (hover: hover) {
        .dsw-fab:hover:not(:disabled) {
          color: var(--dsw-alias-label-primary);
          background: color-mix(in srgb, var(--dsw-alias-label-primary) 9%, transparent);
        }
        .dsw-fab:hover::after {
          visibility: visible;
          opacity: 1;
          transform: translateX(-50%) translateY(0);
        }
      }
      .dsw-fab:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: 2px;
      }
      .dsw-fab:focus-visible::after {
        visibility: visible;
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }
      .dsw-fab:disabled {
        cursor: default;
        opacity: 0.45;
      }
      .dsw-fab-bar-floating {
        z-index: 60;
        border-top: 1px solid var(--dsw-alias-border-l1);
        border-radius: 999px;
        cursor: grab;
        touch-action: none;
        user-select: none;
      }
      .dsw-fab-bar-floating.dsw-fab-bar-dragging {
        width: 160px;
        height: 46px;
        padding: 5px;
        overflow: visible;
        border-top: 1px solid var(--dsw-alias-border-l1);
        border-radius: 22px;
        background: var(--dsw-alias-bg-overlay);
        opacity: 1;
        transform: none;
        transition: none;
        cursor: grabbing;
      }
      .dsw-fab-bar-floating.dsw-fab-bar-dragging::before {
        opacity: 0;
      }
      .dsw-fab-bar-floating.dsw-fab-bar-dragging .dsw-fab {
        opacity: 1;
        pointer-events: auto;
      }
      .dsw-fab-bar-floating.dsw-fab-bar-vertical {
        flex-direction: column;
        width: 18px;
        height: 46px;
      }
      .dsw-fab-bar-floating.dsw-fab-bar-vertical::before {
        top: 50%;
        left: 6px;
        width: 3px;
        height: 18px;
        transform: translateY(-50%);
      }
      .dsw-fab-bar-floating.dsw-fab-bar-vertical:hover,
      .dsw-fab-bar-floating.dsw-fab-bar-vertical:has(.dsw-fab:focus-visible) {
        width: 46px;
        height: 160px;
      }
      .dsw-fab-bar-floating.dsw-fab-bar-vertical.dsw-fab-bar-dragging {
        flex-direction: column;
        width: 46px;
        height: 160px;
      }
      .dsw-fab-bar-floating.dsw-fab-bar-vertical.dsw-fab-bar-side-left .dsw-fab::after {
        top: 50%;
        left: calc(100% + 9px);
        transform: translateY(-50%);
      }
      .dsw-fab-bar-floating.dsw-fab-bar-vertical.dsw-fab-bar-side-right .dsw-fab::after {
        top: 50%;
        right: calc(100% + 9px);
        left: auto;
        transform: translateY(-50%);
      }
      .dsw-toast {
        position: absolute;
        bottom: 16px;
        left: 50%;
        z-index: 30;
        display: flex;
        align-items: center;
        gap: 8px;
        max-width: calc(100% - 28px);
        padding: 8px 12px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 10px;
        color: var(--dsw-alias-label-primary);
        background: var(--dsw-alias-bg-overlay);
        box-shadow: 0 8px 24px color-mix(in srgb, var(--dsw-alias-label-primary) 16%, transparent);
        font-size: 12px;
        line-height: 18px;
        transform: translateX(-50%);
        pointer-events: none;
      }
      .dsw-toast-success {
        border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 55%, var(--dsw-alias-border-l1));
      }
      .dsw-toast-error {
        border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 60%, var(--dsw-alias-border-l1));
      }
      .dsw-toast-info {
        border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, var(--dsw-alias-border-l1));
      }
      .dsw-toast-icon {
        display: inline-flex;
        flex: none;
        color: var(--dsw-alias-state-success-primary);
      }
      .dsw-toast-error .dsw-toast-icon {
        color: var(--dsw-alias-state-error-primary);
      }
      .dsw-toast-info .dsw-toast-icon {
        color: var(--dsw-alias-brand-primary);
      }
      .dsw-fallback {
        align-items: center;
        justify-content: center;
        padding: 24px;
      }
      .dsw-fallback-card {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        max-width: 360px;
        padding: 24px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 16px;
        background: var(--dsw-alias-bg-layer-2);
        text-align: center;
      }
      .dsw-fallback-card h2 {
        margin: 4px 0 0;
        font-size: 15px;
        font-weight: 500;
        line-height: 22px;
      }
      .dsw-fallback-card p {
        margin: 0 0 8px;
        color: var(--dsw-alias-label-secondary);
        font-size: 13px;
        line-height: 20px;
      }
      .dsw-tab-title {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
      }
      .dsw-float-trigger {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        padding: 0;
        border: 0;
        border-radius: 8px;
        color: var(--dsw-alias-label-secondary);
        background: transparent;
        cursor: pointer;
      }
      @media (hover: hover) {
        .dsw-float-trigger:hover {
          color: var(--dsw-alias-label-primary);
          background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
        }
      }
      .dsw-float-trigger[aria-pressed="true"] {
        color: var(--dsw-alias-brand-primary);
      }
      .dsw-float-edge {
        position: fixed;
        top: 50%;
        z-index: 890;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: 30px;
        height: 84px;
        padding: 0;
        border: 1px solid var(--dsw-alias-border-l1);
        border-right: 0;
        border-radius: 14px 0 0 14px;
        color: var(--dsw-alias-label-secondary);
        background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 72%, transparent);
        box-shadow: 0 8px 24px color-mix(in srgb, var(--dsw-alias-label-primary) 16%, transparent);
        opacity: 0.55;
        transform: translateY(-50%);
        backdrop-filter: blur(8px);
        transition: opacity 0.15s ease, color 0.15s ease;
        cursor: pointer;
      }
      @media (hover: hover) {
        .dsw-float-edge:hover {
          color: var(--dsw-alias-brand-primary);
          opacity: 1;
        }
      }
      .dsw-float-edge:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: -3px;
        opacity: 1;
      }
      .dsw-float-trigger:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: 2px;
      }
      .dsw-float-window {
        position: fixed;
        z-index: 900;
        display: flex;
        box-sizing: border-box;
        min-width: 0;
        min-height: 0;
        overflow: hidden;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 16px;
        background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 82%, transparent);
        box-shadow: 0 24px 70px color-mix(in srgb, var(--dsw-alias-label-primary) 26%, transparent);
        opacity: 0.93;
        backdrop-filter: blur(8px);
        transition: opacity 0.15s ease;
      }
      .dsw-float-window:hover,
      .dsw-float-window:focus-within {
        opacity: 1;
      }
      .dsw-float-body {
        position: relative;
        display: flex;
        width: 100%;
        height: 100%;
        min-width: 0;
        min-height: 0;
      }
      .dsw-float-drag {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 14px;
        z-index: 31;
        cursor: move;
        touch-action: none;
      }
      .dsw-float-resize {
        position: absolute;
        z-index: 32;
        touch-action: none;
      }
      .dsw-float-resize-w {
        top: 14px;
        bottom: 12px;
        left: 0;
        width: 8px;
        cursor: ew-resize;
      }
      .dsw-float-resize-e {
        top: 14px;
        bottom: 12px;
        right: 0;
        width: 8px;
        cursor: ew-resize;
      }
      .dsw-float-resize-s {
        left: 12px;
        right: 12px;
        bottom: 0;
        height: 8px;
        cursor: ns-resize;
      }
      .dsw-float-resize-nw,
      .dsw-float-resize-ne,
      .dsw-float-resize-sw,
      .dsw-float-resize-se {
        width: 14px;
        height: 14px;
      }
      .dsw-float-resize-nw { top: 0; left: 0; cursor: nwse-resize; }
      .dsw-float-resize-ne { top: 0; right: 0; cursor: nesw-resize; }
      .dsw-float-resize-sw { bottom: 0; left: 0; cursor: nesw-resize; }
      .dsw-float-resize-se { bottom: 0; right: 0; cursor: nwse-resize; }
      .dsw-modal-root {
        position: fixed;
        inset: 0;
        z-index: 1000;
        display: flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        padding: 24px;
        background: color-mix(in srgb, var(--dsw-alias-label-primary) 24%, transparent);
        backdrop-filter: blur(3px);
      }
      .dsw-modal {
        position: relative;
        display: flex;
        flex-direction: column;
        box-sizing: border-box;
        width: min(600px, 100%);
        max-height: 100%;
        overflow: hidden;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 16px;
        color: var(--dsw-alias-label-primary);
        background: var(--dsw-alias-bg-layer-2);
        box-shadow: 0 20px 56px color-mix(in srgb, var(--dsw-alias-label-primary) 22%, transparent);
        animation: dsw-modal-in 0.16s ease-out;
      }
      .dsw-modal:focus {
        outline: none;
      }
      .dsw-modal-header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        padding: 22px 24px 8px;
      }
      .dsw-modal-heading {
        min-width: 0;
      }
      .dsw-modal-title {
        margin: 0;
        font-size: 16px;
        font-weight: 500;
        line-height: 24px;
      }
      .dsw-modal-description {
        margin: 6px 0 0;
        color: var(--dsw-alias-label-secondary);
        font-size: 13px;
        line-height: 20px;
      }
      .dsw-icon-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        width: 28px;
        height: 28px;
        padding: 0;
        border: 0;
        border-radius: 8px;
        color: var(--dsw-alias-label-secondary);
        background: transparent;
        cursor: pointer;
      }
      @media (hover: hover) {
        .dsw-icon-btn:hover:not(:disabled) {
          color: var(--dsw-alias-label-primary);
          background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
        }
      }
      .dsw-icon-btn:disabled {
        cursor: default;
        opacity: 0.4;
      }
      .dsw-icon-btn:focus-visible,
      .dsw-btn:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: 2px;
      }
      .dsw-modal-body {
        min-height: 0;
        flex: 1 1 auto;
        overflow-y: auto;
        padding: 12px 24px 8px;
      }
      .dsw-modal-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 10px;
        padding: 16px 24px 24px;
      }
      .dsw-modal-notice {
        padding: 0 24px 10px;
      }
      .dsw-modal-notice .dsw-inline-error {
        margin: 0;
      }
      .dsw-footer-group {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
        min-width: 0;
      }
      .dsw-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        box-sizing: border-box;
        height: 36px;
        padding: 0 14px;
        border: 1px solid transparent;
        border-radius: 10px;
        color: var(--dsw-alias-label-primary);
        background: transparent;
        cursor: pointer;
        font: inherit;
        font-size: 14px;
        line-height: 22px;
        white-space: nowrap;
      }
      .dsw-btn-sm {
        height: 28px;
        padding: 0 10px;
        border-radius: 8px;
        font-size: 12px;
        line-height: 18px;
      }
      .dsw-btn-primary {
        color: var(--dsw-alias-label-primary-foreground, var(--dsw-alias-bg-base));
        background: var(--dsw-alias-button-primary-fill, var(--dsw-alias-label-primary));
      }
      .dsw-btn-primary .dsw-spinner {
        border-color: color-mix(in srgb, var(--dsw-alias-label-primary-foreground, var(--dsw-alias-bg-base)) 30%, transparent);
        border-top-color: var(--dsw-alias-label-primary-foreground, var(--dsw-alias-bg-base));
      }
      .dsw-btn-ghost {
        color: var(--dsw-alias-label-primary);
        background: transparent;
      }
      .dsw-btn-outline {
        border-color: var(--dsw-alias-border-l1);
        background: transparent;
      }
      @media (hover: hover) {
        .dsw-btn-ghost:hover:not(:disabled),
        .dsw-btn-outline:hover:not(:disabled) {
          background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
        }
        .dsw-btn-primary:hover:not(:disabled) {
          background: var(--dsw-alias-button-primary-hover, var(--dsw-alias-button-primary-fill, var(--dsw-alias-label-primary)));
        }
      }
      .dsw-btn:disabled {
        cursor: default;
        opacity: 0.45;
      }
      .dsw-state {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 10px;
        min-height: 150px;
        padding: 20px 8px;
        color: var(--dsw-alias-label-secondary);
        text-align: center;
      }
      .dsw-state p {
        margin: 0;
        font-size: 13px;
        line-height: 20px;
      }
      .dsw-inline-error {
        margin: 10px 0 0;
        padding: 8px 10px;
        border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, var(--dsw-alias-border-l1));
        border-radius: 8px;
        color: var(--dsw-alias-label-primary);
        background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, transparent);
        font-size: 12px;
        line-height: 18px;
        overflow-wrap: anywhere;
      }
      .dsw-round-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .dsw-round {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        padding: 12px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 12px;
        background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 70%, transparent);
        cursor: pointer;
        transition: border-color 0.15s ease, background 0.15s ease;
      }
      .dsw-round[data-selected="true"] {
        border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, var(--dsw-alias-border-l1));
        background: color-mix(in srgb, var(--dsw-alias-brand-primary) 7%, var(--dsw-alias-bg-layer-1));
      }
      .dsw-round-select {
        display: contents;
      }
      .dsw-process-toggle {
        position: relative;
        display: inline-flex;
        flex: none;
        align-items: center;
        gap: 6px;
        margin-top: 2px;
        padding: 4px 8px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 8px;
        color: var(--dsw-alias-label-secondary);
        background: transparent;
        font-size: 12px;
        line-height: 18px;
        cursor: pointer;
        user-select: none;
      }
      .dsw-process-toggle[data-selected="true"] {
        border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, var(--dsw-alias-border-l1));
        color: var(--dsw-alias-brand-primary);
        background: color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, transparent);
      }
      @media (hover: hover) {
        .dsw-process-toggle:hover {
          border-color: var(--dsw-alias-border-l2);
          color: var(--dsw-alias-label-primary);
        }
      }
      .dsw-process-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 10px;
        padding: 10px 12px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 12px;
        background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 70%, transparent);
      }
      .dsw-process-master {
        position: relative;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        color: var(--dsw-alias-label-primary);
        font-size: 13px;
        line-height: 19px;
        cursor: pointer;
      }
      .dsw-process-hint {
        color: var(--dsw-alias-label-secondary);
        font-size: 12px;
        line-height: 18px;
      }
      @media (hover: hover) {
        .dsw-round:hover {
          border-color: var(--dsw-alias-border-l2);
        }
      }
      .dsw-checkbox-input {
        position: absolute;
        width: 1px;
        height: 1px;
        margin: 0;
        opacity: 0;
        pointer-events: none;
      }
      .dsw-checkbox {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        box-sizing: border-box;
        width: 18px;
        height: 18px;
        margin-top: 1px;
        border: 1.5px solid var(--dsw-alias-border-l2);
        border-radius: 5px;
        color: transparent;
        background: transparent;
        transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
      }
      .dsw-checkbox[data-checked="true"] {
        border-color: var(--dsw-alias-brand-primary);
        color: var(--dsw-alias-brand-primary);
        background: color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent);
      }
      .dsw-checkbox-input:focus-visible + .dsw-checkbox {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: 2px;
      }
      .dsw-round-main {
        display: flex;
        flex: 1 1 auto;
        flex-direction: column;
        gap: 5px;
        min-width: 0;
      }
      .dsw-round-top {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px 10px;
      }
      .dsw-round-index {
        color: var(--dsw-alias-label-primary);
        font-size: 13px;
        font-weight: 500;
        line-height: 19px;
      }
      .dsw-round-count {
        color: var(--dsw-alias-label-secondary);
        font-size: 11px;
        line-height: 16px;
      }
      .dsw-round-preview {
        display: flex;
        align-items: flex-start;
        gap: 6px;
        min-width: 0;
        font-size: 12px;
        line-height: 18px;
      }
      .dsw-round-label {
        flex: none;
        color: var(--dsw-alias-label-secondary);
        font-size: 11px;
        line-height: 18px;
      }
      .dsw-round-text {
        display: -webkit-box;
        min-width: 0;
        overflow: hidden;
        color: var(--dsw-alias-label-primary);
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
      }
      .dsw-round-missing .dsw-round-text {
        color: var(--dsw-alias-label-secondary);
      }
      .dsw-muted {
        color: var(--dsw-alias-label-secondary);
      }
      .dsw-file-summary {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 4px 12px;
        margin-bottom: 6px;
        color: var(--dsw-alias-label-secondary);
        font-size: 11px;
        line-height: 16px;
      }
      .dsw-file-list {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .dsw-dir-row {
        display: flex;
        align-items: center;
        gap: 6px;
        box-sizing: border-box;
        width: 100%;
        padding: 4px 8px;
        border: 1px solid transparent;
        border-radius: 10px;
        color: var(--dsw-alias-label-primary);
        cursor: grab;
        user-select: none;
      }
      .dsw-dir-row:active {
        cursor: grabbing;
      }
      @media (hover: hover) {
        .dsw-dir-row:hover {
          border-color: var(--dsw-alias-border-l1);
          background: color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent);
        }
      }
      .dsw-dir-toggle {
        display: flex;
        flex: 1 1 auto;
        align-items: center;
        gap: 8px;
        min-width: 0;
        padding: 2px 0;
        border: 0;
        color: inherit;
        background: transparent;
        font: inherit;
        font-size: 12px;
        line-height: 18px;
        text-align: left;
        cursor: inherit;
      }
      .dsw-dir-toggle:focus-visible,
      .dsw-dir-upload:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: 2px;
      }
      .dsw-dir-upload {
        flex: none;
      }
      .dsw-dir-chevron {
        display: inline-flex;
        flex: none;
        color: var(--dsw-alias-label-secondary);
        transition: transform 0.12s ease;
      }
      .dsw-dir-chevron-open {
        transform: rotate(90deg);
      }
      .dsw-dir-icon {
        display: inline-flex;
        flex: none;
        color: var(--dsw-alias-brand-primary);
      }
      .dsw-dir-name {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-weight: 500;
      }
      .dsw-dir-count {
        flex: none;
        margin-left: auto;
        color: var(--dsw-alias-label-secondary);
        font-size: 11px;
        line-height: 16px;
        font-variant-numeric: tabular-nums;
      }
      .dsw-file-row {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 7px 8px;
        border: 1px solid transparent;
        border-radius: 10px;
        cursor: grab;
        user-select: none;
      }
      @media (hover: hover) {
        .dsw-file-row:hover {
          border-color: var(--dsw-alias-border-l1);
          background: color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent);
        }
      }
      .dsw-file-row:active {
        cursor: grabbing;
      }
      .dsw-file-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        width: 34px;
        height: 34px;
        border-radius: 9px;
        color: var(--dsw-alias-brand-primary);
        background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent);
        font-size: 10px;
        font-weight: 600;
        letter-spacing: 0.02em;
      }
      .dsw-file-main {
        display: flex;
        flex: 1 1 auto;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
      }
      .dsw-file-name,
      .dsw-file-path {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .dsw-file-name {
        font-size: 13px;
        line-height: 19px;
      }
      .dsw-file-path {
        color: var(--dsw-alias-label-secondary);
        font-size: 11px;
        line-height: 16px;
      }
      .dsw-file-size {
        flex: none;
        color: var(--dsw-alias-label-secondary);
        font-size: 11px;
        line-height: 16px;
        font-variant-numeric: tabular-nums;
      }
      .dsw-drag-ghost {
        position: fixed;
        z-index: 1200;
        display: flex;
        align-items: center;
        gap: 8px;
        max-width: 280px;
        padding: 8px 10px;
        border: 1px solid var(--dsw-alias-border-l2);
        border-radius: 10px;
        color: var(--dsw-alias-label-primary);
        background: var(--dsw-alias-bg-overlay);
        box-shadow: 0 8px 24px color-mix(in srgb, var(--dsw-alias-label-primary) 18%, transparent);
        font-size: 12px;
        line-height: 18px;
        pointer-events: none;
      }
      .dsw-drag-ghost-name {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .dsw-drop-zone {
        position: fixed;
        z-index: 1100;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        border: 2px dashed var(--dsw-alias-brand-primary);
        border-radius: 12px;
        color: var(--dsw-alias-label-primary);
        background: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, var(--dsw-alias-bg-overlay));
        box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-brand-primary) 24%, transparent);
        pointer-events: none;
      }
      .dsw-drop-zone-label {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 8px 14px;
        border-radius: 999px;
        background: var(--dsw-alias-bg-overlay);
        box-shadow: 0 6px 20px color-mix(in srgb, var(--dsw-alias-label-primary) 16%, transparent);
        font-size: 13px;
        line-height: 20px;
      }
      @keyframes dsw-spin {
        to { transform: rotate(360deg); }
      }
      @keyframes dsw-progress {
        from { transform: translateX(-110%); }
        to { transform: translateX(300%); }
      }
      @keyframes dsw-modal-in {
        from { opacity: 0; transform: translateY(4px) scale(0.985); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      @media (prefers-reduced-motion: reduce) {
        .dsw-spinner,
        .dsw-progress::after,
        .dsw-modal {
          animation: none;
        }
      }
      @media (max-width: 520px) {
        .dsw-modal-header { padding: 18px 18px 8px; }
        .dsw-modal-body { padding: 10px 18px 6px; }
        .dsw-modal-notice { padding: 0 18px 10px; }
        .dsw-modal-footer { padding: 14px 18px 18px; }
        .dsw-file-size { display: none; }
      }
    `;

    function trimBlankLines(text) {
      const lines = String(text).replace(/\r\n?/g, '\n').split('\n');
      let start = 0;
      let end = lines.length;
      while (start < end && lines[start].trim() === '') start += 1;
      while (end > start && lines[end - 1].trim() === '') end -= 1;
      return lines.slice(start, end).join('\n');
    }

    function openingFence(line) {
      const match = /^ {0,3}(`{3,}|~{3,})(.*)$/u.exec(line);
      if (!match) return null;
      const marker = match[1];
      const info = match[2];
      if (marker.startsWith('`') && info.includes('`')) return null;
      return { character: marker.slice(0, 1), length: marker.length };
    }

    function closesFence(line, fence) {
      if (!fence) return false;
      const closing = new RegExp('^ {0,3}' + fence.character + '{' + fence.length + ',}\\s*$', 'u');
      return closing.test(line);
    }

    function parseDetailEntries(lines, units) {
      let mode = null;
      let buffer = [];
      let fence = null;
      const flush = () => {
        if (mode === 'assistant') {
          const text = trimBlankLines(buffer.join('\n'));
          if (text !== '') units.push({ kind: 'assistant', text, process: true });
        }
        mode = null;
        buffer = [];
      };
      for (const line of lines) {
        if (fence) {
          buffer.push(line);
          if (closesFence(line, fence)) fence = null;
          continue;
        }
        const opening = openingFence(line);
        if (opening) {
          fence = opening;
          buffer.push(line);
          continue;
        }
        if (/^\*\*Assistant\*\*\s*$/u.test(line)) {
          flush();
          mode = 'assistant';
          continue;
        }
        if (/^\*\*Tool: `.*`\*\*\s*$/u.test(line)) {
          flush();
          mode = 'tool';
          continue;
        }
        buffer.push(line);
      }
      flush();
    }

    function parseSessionMarkdown(markdown) {
      const lines = String(markdown ?? '').replace(/\r\n?/g, '\n').split('\n');
      let index = 0;
      while (index < lines.length && lines[index].trim() === '') index += 1;
      if (index < lines.length && /^#\s+/u.test(lines[index])) index += 1;
      let look = index;
      while (look < lines.length && lines[look].trim() === '') look += 1;
      if (look < lines.length && lines[look].trim() === 'Session file:') {
        index = look + 1;
        while (index < lines.length && lines[index].trim() === '') index += 1;
        const metadataFence = index < lines.length ? openingFence(lines[index]) : null;
        if (metadataFence) {
          index += 1;
          while (index < lines.length) {
            if (closesFence(lines[index], metadataFence)) {
              index += 1;
              break;
            }
            index += 1;
          }
        }
      } else {
        index = look;
      }

      const units = [];
      let assistantLines = [];
      let userLines = null;
      let assistantFence = null;
      const flushAssistant = () => {
        if (assistantLines.length === 0) return;
        const text = trimBlankLines(assistantLines.join('\n'));
        assistantLines = [];
        if (text !== '') units.push({ kind: 'assistant', text, process: false });
      };
      const flushUser = () => {
        if (userLines === null) return;
        const text = trimBlankLines(userLines.join('\n'));
        userLines = null;
        if (text !== '') units.push({ kind: 'user', text });
      };

      for (; index < lines.length; index += 1) {
        const line = lines[index];
        if (userLines !== null) {
          if (line.startsWith('>')) {
            userLines.push(line === '>' ? '' : line.replace(/^> ?/u, ''));
            continue;
          }
          flushUser();
        }
        if (assistantFence) {
          assistantLines.push(line);
          if (closesFence(line, assistantFence)) assistantFence = null;
          continue;
        }
        if (/^\s*<details(?:\s|>)/u.test(line)) {
          flushAssistant();
          const block = [line];
          let fence = null;
          let closed = false;
          let depth = 0;
          index += 1;
          for (; index < lines.length; index += 1) {
            const inner = lines[index];
            block.push(inner);
            if (fence) {
              if (closesFence(inner, fence)) fence = null;
              continue;
            }
            const opening = openingFence(inner);
            if (opening) {
              fence = opening;
              continue;
            }
            if (/^\s*<details(?:\s|>)/u.test(inner)) {
              depth += 1;
              continue;
            }
            if (/^\s*<\/details>\s*$/u.test(inner)) {
              if (depth === 0) {
                closed = true;
                break;
              }
              depth -= 1;
            }
          }
          const innerLines = closed ? block.slice(1, block.length - 1) : block.slice(1);
          parseDetailEntries(innerLines, units);
          const processText = trimBlankLines(innerLines.join('\n'));
          if (processText !== '') units.push({ kind: 'process', text: processText });
          continue;
        }
        if (/^>/u.test(line)) {
          flushAssistant();
          userLines = [line === '>' ? '' : line.replace(/^> ?/u, '')];
          continue;
        }
        const opening = openingFence(line);
        if (opening) assistantFence = opening;
        assistantLines.push(line);
      }
      flushUser();
      flushAssistant();

      const rounds = [];
      let current = null;
      for (const unit of units) {
        if (unit.kind === 'user') {
          current = { index: rounds.length, user: unit.text, assistantParts: [], processParts: [], finalParts: [], processBlocks: [] };
          rounds.push(current);
        } else if (unit.kind === 'process') {
          if (current === null) {
            current = { index: rounds.length, user: '', assistantParts: [], processParts: [], finalParts: [], processBlocks: [] };
            rounds.push(current);
          }
          current.processBlocks.push(unit.text);
        } else {
          if (current === null) {
            current = { index: rounds.length, user: '', assistantParts: [], processParts: [], finalParts: [], processBlocks: [] };
            rounds.push(current);
          }
          current.assistantParts.push(unit.text);
          if (unit.process) current.processParts.push(unit.text);
          else current.finalParts.push(unit.text);
        }
      }
      return {
        rounds: rounds.map(round => ({
          index: round.index,
          user: round.user,
          assistant: round.assistantParts.join('\n\n'),
          assistantParts: round.assistantParts,
          processParts: round.processParts,
          processBlocks: round.processBlocks,
          final: round.finalParts.join('\n\n'),
        })),
      };
    }

    function buildContextMarkdown(rounds, selectedIndices, labels, selectedProcessIndices) {
      const blocks = [];
      const processSet = selectedProcessIndices instanceof Set
        ? selectedProcessIndices
        : new Set(selectedProcessIndices || []);
      let count = 0;
      for (const roundIndex of selectedIndices) {
        const round = rounds[roundIndex];
        if (!round) continue;
        const processBlocks = Array.isArray(round.processBlocks) ? round.processBlocks : [];
        const processParts = Array.isArray(round.processParts) ? round.processParts : [];
        const finalText = typeof round.final === 'string' ? round.final : (round.assistant || '');
        const processText = processSet.has(roundIndex)
          ? (processBlocks.length > 0 ? processBlocks.join('\n\n') : processParts.join('\n\n'))
          : '';
        if (!round.user && !processText && !finalText) continue;
        count += 1;
        const parts = ['## ' + labels.roundHeading(count)];
        if (round.user) parts.push('**' + labels.user + '**\n\n' + round.user);
        if (processText) parts.push('**' + (labels.process || labels.assistant) + '**\n\n' + processText);
        if (finalText) parts.push('**' + labels.assistant + '**\n\n' + finalText);
        blocks.push(parts.join('\n\n'));
      }
      return blocks.join('\n\n---\n\n');
    }

    function hasContextProcess(round) {
      if (!round) return false;
      return (Array.isArray(round.processBlocks) && round.processBlocks.length > 0) ||
        (Array.isArray(round.processParts) && round.processParts.length > 0);
    }

    function extensionOf(name) {
      const base = String(name).split(/[\\/]/u).pop() || '';
      const dot = base.lastIndexOf('.');
      return dot > 0 ? base.slice(dot).toLowerCase() : '';
    }

    function normalizeAcceptTokens(accepts) {
      const tokens = [];
      for (const value of Array.isArray(accepts) ? accepts : []) {
        if (typeof value !== 'string') continue;
        for (const part of String(value).split(',')) {
          const token = part.trim().toLowerCase();
          if (token !== '') tokens.push(token);
        }
      }
      if (tokens.length === 0) return FALLBACK_UPLOAD_EXTENSIONS.slice();
      return Array.from(new Set(tokens));
    }

    function matchesUploadTokens(extension, tokens) {
      if (extension === '') return false;
      const fileMime = MIME_BY_EXTENSION[extension] || '';
      for (const token of tokens) {
        if (token.startsWith('.')) {
          if (token === extension) return true;
        } else if (token.endsWith('/*')) {
          const prefix = token.slice(0, -1);
          if (fileMime.startsWith(prefix)) return true;
        } else if (token.includes('/')) {
          if (fileMime === token) return true;
        } else if (token === extension.slice(1)) {
          return true;
        }
      }
      return false;
    }

    function isSupportedUploadFile(name, accepts) {
      return matchesUploadTokens(extensionOf(name), normalizeAcceptTokens(accepts));
    }

    function mimeForFile(name) {
      return MIME_BY_EXTENSION[extensionOf(name)] || 'application/octet-stream';
    }

    function formatBytes(bytes) {
      if (!Number.isFinite(bytes) || bytes < 0) return '';
      if (bytes < 1024) return String(bytes) + ' B';
      if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0) + ' KB';
      return (bytes / (1024 * 1024)).toFixed(bytes < 10 * 1024 * 1024 ? 1 : 0) + ' MB';
    }

    function extensionBadge(name) {
      const extension = extensionOf(name).slice(1).toUpperCase();
      return extension === '' ? 'FILE' : extension.slice(0, 4);
    }

    function bytesToBase64(bytes) {
      const data = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
      let binary = '';
      const chunk = 0x8000;
      for (let offset = 0; offset < data.length; offset += chunk) {
        binary += String.fromCharCode.apply(null, data.subarray(offset, offset + chunk));
      }
      return btoa(binary);
    }

    function contextUploadFileName(date) {
      const value = date instanceof Date ? date : new Date();
      const pad = number => String(number).padStart(2, '0');
      const stamp = String(value.getFullYear()) +
        pad(value.getMonth() + 1) +
        pad(value.getDate()) + '-' +
        pad(value.getHours()) +
        pad(value.getMinutes()) +
        pad(value.getSeconds()) + '-' +
        String(value.getMilliseconds()).padStart(3, '0');
      return 'dsh-session-context-' + stamp + '.md';
    }

    async function fetchSessionMarkdown(sessionId, signal) {
      const query = new URLSearchParams({ sessionId: String(sessionId) });
      const response = await fetch(SESSION_MARKDOWN_ROUTE + '?' + query.toString(), { signal });
      if (!response.ok) throw new Error('HTTP ' + String(response.status));
      return response.text();
    }

    async function listWorkspaceFiles(ctx, sessionId, accepts, signal) {
      const tokens = normalizeAcceptTokens(accepts);
      const queue = [''];
      const seen = new Set(['']);
      const files = [];
      const throwIfAborted = () => {
        if (signal?.aborted) throw signal.reason ?? new DOMException('Aborted', 'AbortError');
      };
      while (queue.length > 0) {
        throwIfAborted();
        const directory = queue.shift();
        const result = await ctx.remote.workspaceFiles.list(sessionId, directory === '' ? '.' : directory, signal);
        throwIfAborted();
        if (!result || result.ok !== true) {
          if (directory === '') {
            const message = result?.error?.message || result?.error?.code || 'workspace listing failed';
            throw new Error(message);
          }
          continue;
        }
        for (const entry of result.value.entries || []) {
          const relative = directory === '' ? entry.name : directory + '/' + entry.name;
          if (entry.type === 'directory') {
            if (entry.name.startsWith('.') || SKIP_DIRECTORIES.has(entry.name) || seen.has(relative)) continue;
            seen.add(relative);
            queue.push(relative);
          } else if (entry.type === 'file') {
            if (entry.name.startsWith('.')) continue;
            if (!matchesUploadTokens(extensionOf(entry.name), tokens)) continue;
            files.push({ name: entry.name, path: relative, size: entry.size });
          }
        }
      }
      files.sort((a, b) => a.path.localeCompare(b.path, undefined, { numeric: true, sensitivity: 'base' }));
      return { files, accepts: tokens };
    }

    async function readWorkspaceFile(ctx, sessionId, path, signal) {
      const result = await ctx.remote.workspaceFiles.readBytes(sessionId, path, {}, signal);
      if (!result || result.ok !== true) {
        throw new Error(result?.error?.message || result?.error?.code || 'file read failed');
      }
      const data = result.value.data;
      return data instanceof Uint8Array ? data : new Uint8Array(data);
    }

    function createTabApi(ctx, sessionId, browser, resolveSharedAuthorization, sharedWebsite) {
      return {
        desktop: browser !== undefined,
        browser,
        sessionId,
        fetchSessionMarkdown: signal => fetchSessionMarkdown(sessionId, signal),
        listWorkspaceFiles: (accepts, signal) => listWorkspaceFiles(ctx, sessionId, accepts, signal),
        readWorkspaceFile: (path, signal) => readWorkspaceFile(ctx, sessionId, path, signal),
        async resolveStorageKey(signal) {
          const authorization = await resolveSharedAuthorization(signal);
          if (authorization && typeof authorization.accountId === 'string' && authorization.accountId !== '') {
            return SHARED_WEBSITE_KEY_PREFIX + authorization.accountId;
          }
          return PLUGIN_WEBSITE_KEY;
        },
        async loadStoredWebsiteSession(signal) {
          const host = await fetchHostWebsiteSession(signal);
          if (host) return host;
          try {
            if (sharedWebsite && typeof sharedWebsite.load === 'function') {
              const shared = normalizeWebsiteSession(await sharedWebsite.load(signal));
              if (shared) return shared;
            }
          } catch {}
          return null;
        },
        async saveStoredWebsiteSession(session, signal) {
          const normalized = normalizeWebsiteSession(session);
          if (!normalized) return false;
          try {
            if (sharedWebsite && typeof sharedWebsite.save === 'function' && await sharedWebsite.save(normalized, signal)) {
              return true;
            }
          } catch {}
          return saveHostWebsiteSession(normalized, signal);
        },
        openExternalLogin(url) {
          try {
            if (ctx.sidebarRight && typeof ctx.sidebarRight.openTab === 'function') {
              ctx.sidebarRight.openTab('browser', { params: { url }, revealIfOpened: false });
              return;
            }
          } catch {}
          try {
            window.open(url, '_blank', 'noopener,noreferrer');
          } catch {}
        },
      };
    }

    function desktopBrowser() {
      const desktop = globalThis.dshDesktop;
      if (!desktop || desktop.protocolVersion !== 1) return undefined;
      const browser = desktop.browser;
      if (!browser || typeof browser.acquire !== 'function' || typeof browser.release !== 'function') return undefined;
      return browser;
    }

    function sharedClientMetadata() {
      return {
        version: DSH_DEEPSEEK_CHAT_PROTOCOL_VERSION,
        locale: (globalThis.navigator && globalThis.navigator.language) || 'und',
        timezoneOffsetSeconds: -new Date().getTimezoneOffset() * 60,
      };
    }

    function runGuest(fn, args) {
      // Guest functions are serialized with Function.prototype.toString, so they must stay
      // self-contained (no closure references) and must not be minified/mangled.
      const encoded = (args || []).map(value => {
        const json = JSON.stringify(value);
        return json === undefined ? 'undefined' : json;
      });
      return '(' + fn.toString() + ')(' + encoded.join(', ') + ')';
    }

    // Keep this validator in sync with normalizeWebsiteSession in index.js.
    function normalizeWebsiteSession(value) {
      if (!value || typeof value !== 'object') return null;
      const { token, userId, deviceId } = value;
      if (typeof token !== 'string' || token.length === 0 || token.length > 16384 || token.trim() !== token) return null;
      if (typeof userId !== 'string' || userId.length === 0 || userId.length > 512 || userId.trim() !== userId) return null;
      if (typeof deviceId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(deviceId)) return null;
      return { token, userId, deviceId };
    }

    async function fetchHostWebsiteSession(signal) {
      try {
        const response = await fetch(WEBSITE_SESSION_ROUTE, {
          signal,
          credentials: 'same-origin',
          headers: { accept: 'application/json' },
        });
        if (!response.ok) return null;
        const data = await response.json();
        return normalizeWebsiteSession(data && data.session);
      } catch {
        return null;
      }
    }

    async function saveHostWebsiteSession(session, signal) {
      try {
        const response = await fetch(WEBSITE_SESSION_ROUTE, {
          method: 'POST',
          signal,
          credentials: 'same-origin',
          headers: { 'content-type': 'application/json', accept: 'application/json' },
          body: JSON.stringify({ session }),
        });
        return response.ok;
      } catch {
        return false;
      }
    }

    function guestCaptureWebsiteSession() {
      const parse = raw => {
        try {
          const value = JSON.parse(raw);
          return value && value.__version === '0' && 'value' in value ? value.value : null;
        } catch {
          return null;
        }
      };
      try {
        if (location.origin !== 'https://chat.deepseek.com') return null;
        const storage = window.localStorage;
        const token = parse(storage.getItem('userToken'));
        const info = parse(storage.getItem('__appKit_userInfo'));
        const userId = info && typeof info === 'object' ? info.id : null;
        const deviceId = storage.getItem('deepseek-device-id:chat');
        return typeof token === 'string' && token && typeof userId === 'string' && userId &&
          typeof deviceId === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(deviceId)
          ? { token, userId, deviceId }
          : null;
      } catch {
        return null;
      }
    }

    function guestRestoreWebsiteSession(session) {
      try {
        if (location.origin !== 'https://chat.deepseek.com') return 'failed';
        if (!session || typeof session.token !== 'string' || !session.token ||
          typeof session.userId !== 'string' || !session.userId ||
          typeof session.deviceId !== 'string') return 'failed';
        const storage = window.localStorage;
        const current = storage.getItem('userToken');
        if (current) {
          try {
            const parsed = JSON.parse(current);
            if (parsed && parsed.__version === '0' && parsed.value) return 'present';
          } catch {}
        }
        storage.setItem('deepseek-device-id:chat', session.deviceId);
        storage.setItem('__appKit_userInfo', JSON.stringify({ value: { id: session.userId }, __version: '0' }));
        storage.setItem('userToken', JSON.stringify({ value: session.token, __version: '0' }));
        return 'restored';
      } catch {
        return 'failed';
      }
    }

    function guestProbe() {
      function visible(element) {
        const rect = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return rect.width > 0 && rect.height > 0 && style.display !== 'none' && style.visibility !== 'hidden';
      }
      function inDialog(element) {
        return Boolean(element.closest('[role="dialog"], [aria-modal="true"], .ds-modal-content'));
      }
      const textarea = Array.from(document.querySelectorAll('textarea[name="search"], textarea._27c9245, textarea'))
        .find(element => visible(element) && !inDialog(element));
      const accepted = [];
      for (const input of Array.from(document.querySelectorAll('input[type="file"]'))) {
        for (const part of (input.getAttribute('accept') || '').split(',')) {
          const token = part.trim().toLowerCase();
          if (token !== '') accepted.push(token);
        }
      }
      return {
        href: location.href,
        title: document.title,
        hasComposer: Boolean(textarea),
        accepts: Array.from(new Set(accepted)),
      };
    }

    async function guestUploadFile(name, mime, base64) {
      function inDialog(element) {
        return Boolean(element.closest('[role="dialog"], [aria-modal="true"], .ds-modal-content'));
      }
      const inputs = Array.from(document.querySelectorAll('input[type="file"]')).filter(input => !inDialog(input));
      const dot = name.lastIndexOf('.');
      const extension = dot > 0 ? name.slice(dot).toLowerCase() : '';
      const lowerMime = String(mime || '').toLowerCase();
      const matches = input => {
        const accept = (input.getAttribute('accept') || '').toLowerCase();
        if (accept === '') return true;
        return accept.split(',').map(part => part.trim()).some(token => (
          token === '*' || token === '*/*' || token === extension || token === lowerMime ||
          (token.endsWith('/*') && lowerMime.startsWith(token.slice(0, -1)))
        ));
      };
      const usable = inputs.filter(element => !element.disabled);
      const input = usable.find(element => element.multiple && matches(element)) ||
        usable.find(element => matches(element));
      if (!input) {
        return { ok: false, reason: inputs.length === 0 || usable.length === 0 ? 'no-file-input' : 'unsupported-format' };
      }
      let bytes;
      try {
        const binary = atob(base64);
        bytes = new Uint8Array(binary.length);
        for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
      } catch {
        return { ok: false, reason: 'upload-failed' };
      }
      let file;
      try {
        file = new File([bytes], name, { type: mime || 'application/octet-stream' });
      } catch {
        return { ok: false, reason: 'upload-failed' };
      }
      try {
        const transfer = new DataTransfer();
        transfer.items.add(file);
        input.files = transfer.files;
        input.dispatchEvent(new Event('change', { bubbles: true }));
        return { ok: true, via: 'input' };
      } catch {
        return { ok: false, reason: 'upload-failed' };
      }
    }

    function guestUploadBegin(name, mime) {
      function inDialog(element) {
        return Boolean(element.closest('[role="dialog"], [aria-modal="true"], .ds-modal-content'));
      }
      const inputs = Array.from(document.querySelectorAll('input[type="file"]')).filter(input => !inDialog(input));
      const dot = name.lastIndexOf('.');
      const extension = dot > 0 ? name.slice(dot).toLowerCase() : '';
      const lowerMime = String(mime || '').toLowerCase();
      const matches = input => {
        const accept = (input.getAttribute('accept') || '').toLowerCase();
        if (accept === '') return true;
        return accept.split(',').map(part => part.trim()).some(token => (
          token === '*' || token === '*/*' || token === extension || token === lowerMime ||
          (token.endsWith('/*') && lowerMime.startsWith(token.slice(0, -1)))
        ));
      };
      const usable = inputs.filter(element => !element.disabled);
      const input = usable.find(element => element.multiple && matches(element)) ||
        usable.find(element => matches(element));
      if (!input) {
        return { ok: false, reason: inputs.length === 0 || usable.length === 0 ? 'no-file-input' : 'unsupported-format' };
      }
      window.__dshDeepseekWebUpload = { input, name, mime: mime || 'application/octet-stream', parts: [] };
      return { ok: true };
    }

    function guestUploadChunk(index, base64) {
      const state = window.__dshDeepseekWebUpload;
      if (!state) return { ok: false, reason: 'upload-failed' };
      try {
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let offset = 0; offset < binary.length; offset += 1) bytes[offset] = binary.charCodeAt(offset);
        state.parts[index] = bytes;
        return { ok: true };
      } catch {
        try { delete window.__dshDeepseekWebUpload; } catch {}
        return { ok: false, reason: 'upload-failed' };
      }
    }

    async function guestUploadFinish() {
      const state = window.__dshDeepseekWebUpload;
      if (!state) return { ok: false, reason: 'upload-failed' };
      try {
        const parts = [];
        for (let index = 0; index < state.parts.length; index += 1) {
          if (!state.parts[index]) return { ok: false, reason: 'upload-failed' };
          parts.push(state.parts[index]);
        }
        const file = new File(parts, state.name, { type: state.mime });
        const transfer = new DataTransfer();
        transfer.items.add(file);
        state.input.files = transfer.files;
        state.input.dispatchEvent(new Event('change', { bubbles: true }));
        return { ok: true, via: 'input' };
      } catch {
        return { ok: false, reason: 'upload-failed' };
      } finally {
        try { delete window.__dshDeepseekWebUpload; } catch {}
      }
    }

    function guestUploadAbort() {
      try { delete window.__dshDeepseekWebUpload; } catch {}
      return { ok: true };
    }

    async function guestCopyLastReply() {
      function visible(element) {
        const rect = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return rect.width > 0 && rect.height > 0 && style.display !== 'none' && style.visibility !== 'hidden';
      }
      function inDialog(element) {
        return Boolean(element.closest('[role="dialog"], [aria-modal="true"], .ds-modal-content'));
      }
      function inThinking(element) {
        return Boolean(element.closest('.ds-think-content'));
      }
      const assistants = Array.from(document.querySelectorAll('.ds-assistant-message-main-content'))
        .filter(element => visible(element) && !inDialog(element) && !inThinking(element));
      let content = assistants[assistants.length - 1] || null;
      if (!content) {
        const markdowns = Array.from(document.querySelectorAll('.ds-markdown'))
          .filter(element => visible(element) && !inDialog(element) && !inThinking(element));
        content = markdowns[markdowns.length - 1] || null;
      }
      if (!content) return { ok: false, reason: 'no-reply' };
      const fallbackText = () => (content.innerText || content.textContent || '').trim();
      const item = content.closest('[data-virtual-list-item-key]') || content.closest('._4f9bf79') || content.parentElement || content;
      const outsideContent = element => !content.contains(element) && !inThinking(element) && !inDialog(element) && visible(element);
      const buttons = Array.from(item.querySelectorAll('button, .ds-button, .ds-icon-button, [role="button"]'))
        .filter(outsideContent);
      const readAttribute = (element, name) => (typeof element.getAttribute === 'function' ? element.getAttribute(name) : null);
      const labelOf = element => [
        readAttribute(element, 'aria-label'),
        readAttribute(element, 'title'),
        readAttribute(element, 'data-testid'),
      ].filter(Boolean).join(' ');
      const byLabel = buttons.find(element => /copy|复制/i.test(labelOf(element)));
      const copyByIcon = buttons.find(element => element.querySelector('[class*="ea97c74a"]'));
      const iconOnly = buttons.find(element => !(element.textContent || '').trim());
      const button = byLabel || copyByIcon || iconOnly;
      if (!button) {
        const fallback = fallbackText();
        return fallback ? { ok: true, text: fallback, fallback: true } : { ok: false, reason: 'no-reply' };
      }
      let captured = null;
      const clipboard = navigator.clipboard;
      const originalWrite = clipboard ? clipboard.writeText : null;
      const hadOwnWrite = Boolean(clipboard && Object.prototype.hasOwnProperty.call(clipboard, 'writeText'));
      let writePatched = false;
      const originalExec = document.execCommand;
      const hadOwnExec = Object.prototype.hasOwnProperty.call(document, 'execCommand');
      let execPatched = false;
      try {
        if (clipboard && typeof originalWrite === 'function') {
          try {
            clipboard.writeText = function writeText(value) {
              const text = typeof value === 'string' ? value : (value === null || value === undefined ? '' : String(value));
              if (text.trim() !== '') captured = text;
              return Promise.resolve();
            };
            writePatched = clipboard.writeText !== originalWrite;
          } catch {}
        }
        try {
          document.execCommand = function execCommand(command, ...args) {
            if (String(command).toLowerCase() === 'copy') {
              const active = document.activeElement;
              if (active && (active.tagName === 'TEXTAREA' || active.tagName === 'INPUT')) captured = active.value;
              else {
                const selection = window.getSelection();
                captured = selection ? selection.toString() : '';
              }
              return true;
            }
            if (typeof originalExec === 'function') return originalExec.apply(document, [command, ...args]);
            return false;
          };
          execPatched = document.execCommand !== originalExec;
        } catch {}
        button.click();
        const deadline = Date.now() + 160;
        while (captured === null && Date.now() < deadline) {
          await new Promise(resolve => setTimeout(resolve, 20));
        }
      } catch {
        // Fall back to rendered text below.
      } finally {
        if (writePatched) {
          try {
            if (hadOwnWrite) clipboard.writeText = originalWrite;
            else delete clipboard.writeText;
          } catch {}
        }
        if (execPatched) {
          try {
            if (hadOwnExec) document.execCommand = originalExec;
            else delete document.execCommand;
          } catch {}
        }
      }
      if (captured !== null && String(captured).trim() !== '') {
        return { ok: true, text: String(captured), fallback: false };
      }
      const fallback = fallbackText();
      return fallback ? { ok: true, text: fallback, fallback: true } : { ok: false, reason: 'no-reply' };
    }

    function Svg({ size = 16, children, className }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 16 16',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.5,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        className,
        'aria-hidden': 'true',
        focusable: 'false',
      }, children);
    }

    function CloseIcon(props) {
      return h(Svg, props, h('path', { d: 'M3.5 3.5l9 9M12.5 3.5l-9 9' }));
    }
    function CheckIcon(props) {
      return h(Svg, props, h('path', { d: 'M3 8.4l3.1 3.1L13 4.7' }));
    }
    function ContextIcon(props) {
      return h(Svg, props,
        h('path', { d: 'M2.5 4.3A1.8 1.8 0 0 1 4.3 2.5h7.4a1.8 1.8 0 0 1 1.8 1.8v5.1a1.8 1.8 0 0 1-1.8 1.8H8.3L5.5 13.2v-2H4.3a1.8 1.8 0 0 1-1.8-1.8z' }),
        h('path', { d: 'M5.2 5.5h5.6M5.2 8h3.8' }));
    }
    function FilesIcon(props) {
      return h(Svg, props,
        h('path', { d: 'M8 2.5v7.4M5.2 5.4L8 2.6l2.8 2.8' }),
        h('path', { d: 'M3 10.6v1.1a1.8 1.8 0 0 0 1.8 1.8h6.4a1.8 1.8 0 0 0 1.8-1.8v-1.1' }));
    }
    function FolderIcon(props) {
      return h(Svg, props,
        h('path', { d: 'M2.5 4.5A1.5 1.5 0 0 1 4 3h2.2l1.3 1.4H12a1.5 1.5 0 0 1 1.5 1.5v5.6A1.5 1.5 0 0 1 12 13H4a1.5 1.5 0 0 1-1.5-1.5z' }));
    }
    function ChevronIcon(props) {
      return h(Svg, props, h('path', { d: 'M6 3.5L10.5 8 6 12.5' }));
    }
    function ReplyIcon(props) {
      return h(Svg, props,
        h('path', { d: 'M8 2.5v7.1M5.2 7l2.8 2.8L10.8 7' }),
        h('path', { d: 'M3 11.6v1a1.5 1.5 0 0 0 1.5 1.5h7a1.5 1.5 0 0 0 1.5-1.5v-1' }));
    }
    function RefreshIcon(props) {
      return h(Svg, props,
        h('path', { d: 'M13.2 6.2A5.6 5.6 0 1 0 13.5 9.4' }),
        h('path', { d: 'M13.5 2.8v3.6H9.9' }));
    }
    function ErrorIcon(props) {
      return h(Svg, props, h('path', { d: 'M8 2.5l5.5 10.2h-11z' }), h('path', { d: 'M8 6.2v3.4M8 11.8h.01' }));
    }
    function ChatGlyph(props) {
      return h(Svg, props,
        h('path', { d: 'M2.5 4.1A1.6 1.6 0 0 1 4.1 2.5h7.8a1.6 1.6 0 0 1 1.6 1.6v5.2a1.6 1.6 0 0 1-1.6 1.6H8.2L5.5 13v-2.1H4.1a1.6 1.6 0 0 1-1.6-1.6z' }),
        h('path', { d: 'M5.3 5.4h5.4M5.3 7.9h3.5' }));
    }
    function GuideChatIcon(props) {
      return h(Svg, { ...props, size: props.size || 18 }, h('path', { d: 'M2.5 4.1A1.6 1.6 0 0 1 4.1 2.5h7.8a1.6 1.6 0 0 1 1.6 1.6v5.2a1.6 1.6 0 0 1-1.6 1.6H8.2L5.5 13v-2.1H4.1a1.6 1.6 0 0 1-1.6-1.6z' }), h('path', { d: 'M5 6.4h6M5 8.6h4' }));
    }

    function Spinner({ small }) {
      return h('span', { className: 'dsw-spinner' + (small ? ' dsw-spinner-small' : ''), 'aria-hidden': 'true' });
    }

    function failureText(t, value) {
      const raw = value && value.message ? value.message : (value === undefined || value === null ? '' : String(value));
      if (raw === 'web-not-ready') return t('toast.webNotReady');
      if (raw === 'guest-timeout') return t('toast.timeout');
      if (raw === 'no-composer') return t('toast.noComposer');
      if (raw === 'no-reply') return t('toast.noReply');
      if (raw === 'no-file-input') return t('toast.noFileInput');
      if (raw === 'upload-failed') return t('toast.uploadFailed');
      if (raw === 'unsupported-format') return t('toast.unsupportedFormat');
      if (raw === 'composer-unavailable') return t('toast.composerUnavailable');
      if (raw === 'reply-empty') return t('toast.replyEmpty');
      if (raw === '') return t('toast.unknownError');
      if (/^(body-too-large|invalid-json|invalid-session|save-failed|internal-error|method-not-allowed|request-aborted|guest-aborted)$/u.test(raw)) {
        return t('toast.requestFailed');
      }
      return raw;
    }

    function ModalShell({ title, description, onClose, closeLabel, busy, notice, footer, children }) {
      const titleId = useId();
      const dialogRef = useRef(null);
      const closeRef = useRef(onClose);
      const busyRef = useRef(busy);
      closeRef.current = onClose;
      busyRef.current = busy;
      useEffect(() => {
        const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const dialog = dialogRef.current;
        const focusTarget = () => {
          if (!dialog) return;
          const target = dialog.querySelector('button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])') || dialog;
          if (target instanceof HTMLElement) target.focus({ preventScroll: true });
        };
        const frame = requestAnimationFrame(focusTarget);
        const onKeyDown = event => {
          if (event.key === 'Escape') {
            if (!busyRef.current) {
              event.preventDefault();
              event.stopPropagation();
              closeRef.current();
            }
            return;
          }
          if (event.key !== 'Tab' || !dialog) return;
          const focusable = Array.from(dialog.querySelectorAll('button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'))
            .filter(element => element instanceof HTMLElement && element.getClientRects().length > 0);
          if (focusable.length === 0) {
            event.preventDefault();
            return;
          }
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          const active = document.activeElement;
          if (event.shiftKey && (active === first || !dialog.contains(active))) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
            event.preventDefault();
            first.focus();
          }
        };
        document.addEventListener('keydown', onKeyDown, true);
        return () => {
          cancelAnimationFrame(frame);
          document.removeEventListener('keydown', onKeyDown, true);
          document.body.style.overflow = previousOverflow;
          if (previous && previous.isConnected) previous.focus({ preventScroll: true });
        };
      }, []);

      return createPortal(h('div', {
        className: 'dsw-modal-root',
        onMouseDown: event => {
          if (event.target === event.currentTarget && !busyRef.current) closeRef.current();
        },
      }, h('div', {
        ref: dialogRef,
        className: 'dsw-modal',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': titleId,
        tabIndex: -1,
        onMouseDown: event => event.stopPropagation(),
      },
      h('div', { className: 'dsw-modal-header' },
        h('div', { className: 'dsw-modal-heading' },
          h('h2', { id: titleId, className: 'dsw-modal-title' }, title),
          description ? h('p', { className: 'dsw-modal-description' }, description) : null
        ),
        h('button', {
          type: 'button',
          className: 'dsw-icon-btn',
          'aria-label': closeLabel,
          title: closeLabel,
          disabled: busy,
          onClick: onClose,
        }, h(CloseIcon, { size: 14 }))
      ),
      h('div', { className: 'dsw-modal-body' }, children),
      notice ? h('div', { className: 'dsw-modal-notice' }, notice) : null,
      footer ? h('div', { className: 'dsw-modal-footer' }, footer) : null)), document.body);
    }

    function RoundRow({ t, round, index, selected, onToggle, processSelected, onToggleProcess }) {
      const user = round.user || '';
      const assistant = typeof round.final === 'string' ? round.final : (round.assistant || '');
      const processBlocks = Array.isArray(round.processBlocks) ? round.processBlocks : [];
      const processParts = Array.isArray(round.processParts) ? round.processParts : [];
      const processText = processBlocks.length > 0 ? processBlocks.join('\n\n') : processParts.join('\n\n');
      const hasProcess = processText !== '';
      const processCount = processBlocks.length > 0 ? processBlocks.length : processParts.length;
      return h('div', { className: 'dsw-round', 'data-selected': selected ? 'true' : 'false' },
        h('label', { className: 'dsw-round-select' },
          h('input', {
            type: 'checkbox',
            className: 'dsw-checkbox-input',
            checked: selected,
            onChange: () => onToggle(index),
            'aria-label': t('context.selectRound', { n: index + 1 }),
          }),
          h('span', { className: 'dsw-checkbox', 'data-checked': selected ? 'true' : 'false', 'aria-hidden': 'true' },
            h(CheckIcon, { size: 12 })),
          h('span', { className: 'dsw-round-main' },
            h('span', { className: 'dsw-round-top' },
              h('span', { className: 'dsw-round-index' }, t('context.round', { n: index + 1 })),
              h('span', { className: 'dsw-round-count' }, t('context.userChars', { count: user.length })),
              assistant
                ? h('span', { className: 'dsw-round-count' }, t('context.assistantChars', { count: assistant.length }))
                : h('span', { className: 'dsw-round-count' }, t('context.noAssistant'))
            ),
            user
              ? h('span', { className: 'dsw-round-preview' },
                  h('span', { className: 'dsw-round-label' }, t('context.user')),
                  h('span', { className: 'dsw-round-text' }, user))
              : null,
            assistant
              ? h('span', { className: 'dsw-round-preview' },
                  h('span', { className: 'dsw-round-label' }, t('context.assistant')),
                  h('span', { className: 'dsw-round-text' }, assistant))
              : null,
          )
        ),
        hasProcess
          ? h('label', {
              className: 'dsw-process-toggle',
              'data-selected': processSelected ? 'true' : 'false',
            },
            h('input', {
              type: 'checkbox',
              className: 'dsw-checkbox-input',
              checked: processSelected,
              onChange: () => onToggleProcess(index),
              'aria-label': t('context.processRound', { n: index + 1 }),
            }),
            h('span', { className: 'dsw-checkbox', 'data-checked': processSelected ? 'true' : 'false', 'aria-hidden': 'true' },
              processSelected ? h(CheckIcon, { size: 12 }) : null),
            h('span', null, processCount > 0 ? t('context.processToggle', { count: processCount }) : t('context.process')))
          : null
      );
    }

    function ContextBody({ t, state, onToggle, onToggleProcess }) {
      if (state.phase === 'loading') {
        return h('div', { className: 'dsw-state' }, h(Spinner), h('p', null, t('context.loading')));
      }
      if (state.phase === 'error') {
        return h('div', { className: 'dsw-state' },
          h(ErrorIcon, { size: 22 }),
          h('p', { role: 'alert' }, t('context.loadFailed', { message: state.error })));
      }
      if (state.rounds.length === 0) {
        return h('div', { className: 'dsw-state' }, h(ChatGlyph, { size: 24 }), h('p', null, t('context.empty')));
      }
      const selectedProcess = state.processSelected || new Set();
      return h('div', { className: 'dsw-round-list' },
        state.rounds.map((round, index) => h(RoundRow, {
          key: index,
          t,
          round,
          index,
          selected: state.selected.has(index),
          onToggle,
          processSelected: selectedProcess.has(index),
          onToggleProcess,
        })),
      );
    }

    function buildWorkspaceFileTree(files) {
      const root = { name: '', path: '', dirs: new Map(), files: [], count: 0 };
      for (const file of Array.isArray(files) ? files : []) {
        const segments = String(file.path || file.name || '').split(/[\\/]/u).filter(Boolean);
        const name = segments.pop() || file.name || '';
        let node = root;
        root.count += 1;
        let prefix = '';
        for (const segment of segments) {
          prefix = prefix === '' ? segment : prefix + '/' + segment;
          let child = node.dirs.get(segment);
          if (!child) {
            child = { name: segment, path: prefix, dirs: new Map(), files: [], count: 0 };
            node.dirs.set(segment, child);
          }
          child.count += 1;
          node = child;
        }
        node.files.push(file);
      }
      return root;
    }

    function flattenWorkspaceFileTree(node, expanded, depth, rows) {
      const dirs = Array.from(node.dirs.values())
        .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));
      for (const dir of dirs) {
        const isExpanded = expanded instanceof Set && expanded.has(dir.path);
        rows.push({ type: 'directory', depth, dir, expanded: isExpanded, collapsed: !isExpanded });
        if (isExpanded) flattenWorkspaceFileTree(dir, expanded, depth + 1, rows);
      }
      const files = node.files.slice()
        .sort((a, b) => String(a.name).localeCompare(String(b.name), undefined, { numeric: true, sensitivity: 'base' }));
      for (const file of files) rows.push({ type: 'file', depth, file });
      return rows;
    }

    function collectWorkspaceNodeFiles(node, out) {
      const files = out || [];
      if (!node) return files;
      for (const file of node.files) files.push(file);
      for (const dir of node.dirs.values()) collectWorkspaceNodeFiles(dir, files);
      return files;
    }

    function planFolderUpload(files, status, limit) {
      const list = Array.isArray(files) ? files : [];
      if (list.length > limit) return { allowed: false, total: list.length, pending: [] };
      const pending = list.filter(file => ((status && status[file.path]) || 'idle') !== 'uploaded');
      return { allowed: true, total: list.length, pending };
    }

    function FilesBody({ t, state, status, onUpload, onBeginDrag }) {
      const [expanded, setExpanded] = useState(() => new Set());
      const filesRef = useRef(state.files);
      useEffect(() => {
        if (filesRef.current === state.files) return;
        filesRef.current = state.files;
        setExpanded(new Set());
      }, [state.files]);
      const toggleDir = path => {
        setExpanded(prev => {
          const next = new Set(prev);
          if (next.has(path)) next.delete(path);
          else next.add(path);
          return next;
        });
      };
      if (state.phase === 'loading') {
        return h('div', { className: 'dsw-state' }, h(Spinner), h('p', null, t('files.loading')));
      }
      if (state.phase === 'error') {
        return h('div', { className: 'dsw-state' },
          h(ErrorIcon, { size: 22 }),
          h('p', { role: 'alert' }, t('files.loadFailed', { message: state.error })));
      }
      if (state.files.length === 0) {
        return h('div', { className: 'dsw-state' }, h(FilesIcon, { size: 24 }), h('p', null, t('files.empty')));
      }
      const rows = flattenWorkspaceFileTree(buildWorkspaceFileTree(state.files), expanded, 0, []);
      return h(React.Fragment, null,
        h('div', { className: 'dsw-file-summary' },
          h('span', null, t('files.count', { count: state.files.length }))
        ),
        h('div', { className: 'dsw-file-list' },
          rows.map(row => {
            if (row.type === 'directory') {
              const dirFiles = collectWorkspaceNodeFiles(row.dir);
              const dirStatuses = dirFiles.map(file => status[file.path] || 'idle');
              const dirBusy = dirStatuses.some(value => value === 'uploading');
              const dirDone = dirFiles.length > 0 && dirStatuses.every(value => value === 'uploaded');
              const dirFailed = dirStatuses.some(value => value === 'failed');
              const selection = { kind: 'folder', name: row.dir.name, path: row.dir.path, files: dirFiles };
              return h('div', {
                key: 'd:' + row.dir.path,
                className: 'dsw-dir-row',
                title: t('files.dragHint'),
                style: { paddingLeft: (8 + row.depth * 16) + 'px' },
                onPointerDown: event => onBeginDrag(selection, event),
              },
              h('button', {
                type: 'button',
                className: 'dsw-dir-toggle',
                'aria-expanded': row.expanded ? 'true' : 'false',
                onClick: () => toggleDir(row.dir.path),
              },
              h('span', {
                className: 'dsw-dir-chevron' + (row.expanded ? ' dsw-dir-chevron-open' : ''),
                'aria-hidden': 'true',
              }, h(ChevronIcon, { size: 12 })),
              h('span', { className: 'dsw-dir-icon', 'aria-hidden': 'true' }, h(FolderIcon, { size: 15 })),
              h('span', { className: 'dsw-dir-name', title: row.dir.path }, row.dir.name)),
              h('span', { className: 'dsw-dir-count' }, t('files.dirCount', { count: row.dir.count })),
              h('button', {
                type: 'button',
                className: 'dsw-btn dsw-btn-sm dsw-btn-ghost dsw-dir-upload',
                disabled: dirBusy || dirDone,
                'aria-label': t('files.uploadFolderAria', { name: row.dir.name }),
                onPointerDown: event => event.stopPropagation(),
                onClick: () => { onUpload(selection); },
              },
              dirBusy ? h(Spinner, { small: true }) : dirDone ? h(CheckIcon, { size: 12 }) : null,
              dirBusy ? t('files.uploading') : dirDone ? t('files.uploaded') : dirFailed ? t('files.retry') : t('files.upload'))
              );
            }
            const file = row.file;
            const fileStatus = status[file.path] || 'idle';
            const busy = fileStatus === 'uploading';
            const done = fileStatus === 'uploaded';
            const selection = { kind: 'file', name: file.name, path: file.path, files: [file] };
            return h('div', {
              key: 'f:' + file.path,
              className: 'dsw-file-row',
              role: 'listitem',
              title: t('files.dragHint'),
              style: { paddingLeft: (8 + row.depth * 16) + 'px' },
              onPointerDown: event => onBeginDrag(selection, event),
            },
            h('span', { className: 'dsw-file-badge', 'aria-hidden': 'true' }, extensionBadge(file.name)),
            h('span', { className: 'dsw-file-main' },
              h('span', { className: 'dsw-file-name', title: file.name }, file.name),
              file.path !== file.name
                ? h('span', { className: 'dsw-file-path', title: file.path }, file.path)
                : null
            ),
            h('span', { className: 'dsw-file-size' }, formatBytes(file.size)),
            h('button', {
              type: 'button',
              className: 'dsw-btn dsw-btn-sm dsw-btn-ghost',
              disabled: busy || done,
              'aria-label': t('files.uploadAria', { name: file.name }),
              onPointerDown: event => event.stopPropagation(),
              onClick: () => { onUpload(selection); },
            },
            busy ? h(Spinner, { small: true }) : done ? h(CheckIcon, { size: 12 }) : null,
            busy ? t('files.uploading') : done ? t('files.uploaded') : fileStatus === 'failed' ? t('files.retry') : t('files.upload'))
            );
          })
        )
      );
    }

    function ToastIcon({ tone }) {
      if (tone === 'error') return h(ErrorIcon, { size: 14 });
      return h(CheckIcon, { size: 14 });
    }

    function DswTitle({ t }) {
      return h(React.Fragment, null, h(GuideChatIcon, { size: 16 }), h('span', null, t('tab.title')));
    }

    function DeepSeekTab(props) {
      const { t, api, useInput, inputActions, useTabInfo, active: activeProp } = props;
      const [reservation, setReservation] = useState(null);
      const [retry, setRetry] = useState(0);
      const [webState, setWebState] = useState({ loading: true, loaded: false, error: null });
      const [modal, setModal] = useState(null);
      const [fileStatus, setFileStatus] = useState({});
      const [fileNotice, setFileNotice] = useState(null);
      const [toast, setToast] = useState(null);
      const [drag, setDrag] = useState(null);
      const [busyReply, setBusyReply] = useState(false);
      const fabPos = useFloatFabPos();
      const [fabDragging, setFabDragging] = useState(null);
      const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
      const guestRef = useRef(null);
      const stageRef = useRef(null);
      const detachRef = useRef(null);
      const modalAbortRef = useRef(null);
      const dragCleanupRef = useRef(null);
      const fabDragRef = useRef(null);
      const fabSuppressClickRef = useRef(false);
      const uploadChainRef = useRef(Promise.resolve());
      const loginOpenedRef = useRef(false);
      const syncSessionRef = useRef(null);
      const inputDraft = useInput(s => s.draft);
      const tabInfo = useTabInfo();
      const tabVisible = !tabInfo || !tabInfo.tab || tabInfo.tab.visible !== false;
      const active = activeProp === undefined ? tabVisible : Boolean(activeProp);
      const activeRef = useRef(active);
      activeRef.current = active;
      const apiRef = useRef(api);
      const tRef = useRef(t);
      apiRef.current = api;
      tRef.current = t;

      const executeGuest = useCallback(async (source, timeoutMs, signal) => {
        const element = guestRef.current;
        if (!element) throw new Error('web-not-ready');
        if (signal && signal.aborted) throw new Error('guest-aborted');
        let timer = null;
        let onAbort = null;
        try {
          return await Promise.race([
            element.executeJavaScript(source),
            new Promise((_, reject) => {
              timer = setTimeout(() => reject(new Error('guest-timeout')), timeoutMs || 10000);
              if (signal) {
                onAbort = () => reject(new Error('guest-aborted'));
                signal.addEventListener('abort', onAbort, { once: true });
              }
            }),
          ]);
        } finally {
          if (timer !== null) clearTimeout(timer);
          if (signal && onAbort) signal.removeEventListener('abort', onAbort);
        }
      }, []);

      const webviewRect = useCallback(() => {
        const element = guestRef.current;
        if (!element) return null;
        const rect = element.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return null;
        return { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
      }, []);

      const showToast = useCallback((message, tone) => {
        setToast({ message, tone: tone || 'info', seq: Date.now() });
      }, []);

      useEffect(() => {
        if (!toast) return undefined;
        const timer = setTimeout(() => setToast(null), toast.tone === 'error' ? 6000 : 3600);
        return () => clearTimeout(timer);
      }, [toast]);

      useEffect(() => {
        const currentApi = apiRef.current;
        if (!currentApi.desktop || !currentApi.browser) return undefined;
        let cancelled = false;
        let held = null;
        const abort = new AbortController();
        setWebState({ loading: true, loaded: false, error: null });
        setReservation(null);
        (async () => {
          try {
            const storageKey = await currentApi.resolveStorageKey(abort.signal);
            if (cancelled) return;
            const acquired = await currentApi.browser.acquire(storageKey);
            if (cancelled) {
              try { await currentApi.browser.release(acquired.lease); } catch {}
              return;
            }
            held = acquired;
            setReservation({ lease: acquired.lease, partition: acquired.partition, storageKey });
          } catch (error) {
            if (!cancelled) setWebState({ loading: false, loaded: false, error: failureText(tRef.current, error) });
          }
        })();
        return () => {
          cancelled = true;
          abort.abort();
          if (held) {
            try { currentApi.browser.release(held.lease); } catch {}
          }
        };
      }, [retry]);

      const attachGuest = useCallback(element => {
        if (detachRef.current) {
          detachRef.current();
          detachRef.current = null;
        }
        guestRef.current = element;
        const currentApi = apiRef.current;
        if (!element || !reservation || !currentApi.browser) return;
        const controller = new AbortController();
        const signal = controller.signal;
        let bootstrapped = false;
        let restoreAttempted = false;
        let savedSessionFingerprint = '';
        let syncingWebsiteSession = false;
        const syncWebsiteSession = async () => {
          if (signal.aborted || !bootstrapped || syncingWebsiteSession) return;
          if (!activeRef.current || (typeof document !== 'undefined' && document.hidden)) return;
          syncingWebsiteSession = true;
          try {
            const current = normalizeWebsiteSession(await executeGuest(runGuest(guestCaptureWebsiteSession), 5000, signal));
            if (signal.aborted) return;
            if (current) {
              const fingerprint = JSON.stringify(current);
              if (fingerprint !== savedSessionFingerprint) {
                const saved = await apiRef.current.saveStoredWebsiteSession(current, signal);
                if (saved) savedSessionFingerprint = fingerprint;
              }
              return;
            }
            if (restoreAttempted) return;
            restoreAttempted = true;
            const stored = await apiRef.current.loadStoredWebsiteSession(signal);
            if (!stored || signal.aborted) return;
            const result = await executeGuest(runGuest(guestRestoreWebsiteSession, [stored]), 5000, signal);
            if (result === 'restored' && !signal.aborted) {
              try { element.reload(); } catch {}
            }
          } catch {}
          finally {
            syncingWebsiteSession = false;
          }
        };
        syncSessionRef.current = syncWebsiteSession;
        const readyTimer = setTimeout(() => {
          if (signal.aborted || bootstrapped) return;
          setWebState(prev => prev.error ? prev : { loading: false, loaded: prev.loaded, error: tRef.current('toast.webNotReady') });
        }, 12000);
        const setLoaded = () => setWebState(prev => ({ ...prev, loading: false, loaded: true, error: null }));
        const handleReady = () => {
          if (bootstrapped || signal.aborted) return;
          bootstrapped = true;
          clearTimeout(readyTimer);
          setWebState(prev => ({ ...prev, loading: true, error: null }));
          try {
            if (GUEST_USER_AGENT && typeof element.setUserAgent === 'function') element.setUserAgent(GUEST_USER_AGENT);
          } catch {}
          Promise.resolve(element.loadURL(DEEPSEEK_URL)).catch(error => {
            if (signal.aborted) return;
            if (error && error.code === 'ERR_ABORTED') return;
            setWebState(prev => ({ ...prev, loading: false, loaded: prev.loaded, error: failureText(tRef.current, error) }));
          });
        };
        const handleStart = () => {
          if (!signal.aborted) setWebState(prev => ({ ...prev, loading: true }));
        };
        const handleStop = () => {
          if (!signal.aborted && bootstrapped) {
            setLoaded();
            void syncWebsiteSession();
          }
        };
        const handleFail = event => {
          if (signal.aborted) return;
          if (event && event.isMainFrame === false) return;
          if (event && event.errorCode === -3) return;
          const description = event && (event.errorDescription || event.errorCode);
          setWebState(prev => ({ ...prev, loading: false, error: description ? String(description) : tRef.current('web.loadErrorHint') }));
        };
        element.addEventListener('dom-ready', handleReady, { signal });
        element.addEventListener('did-start-loading', handleStart, { signal });
        element.addEventListener('did-stop-loading', handleStop, { signal });
        element.addEventListener('did-fail-load', handleFail, { signal });
        const sessionTimer = setInterval(() => { void syncWebsiteSession(); }, 2500);
        let unsubscribe = null;
        if (typeof currentApi.browser.onOpenRequested === 'function') {
          try {
            unsubscribe = currentApi.browser.onOpenRequested(reservation.lease, url => {
              loginOpenedRef.current = true;
              currentApi.openExternalLogin(url);
            });
          } catch {}
        }
        detachRef.current = () => {
          clearTimeout(readyTimer);
          clearInterval(sessionTimer);
          controller.abort();
          if (syncSessionRef.current === syncWebsiteSession) syncSessionRef.current = null;
          if (unsubscribe) {
            try { unsubscribe(); } catch {}
          }
          detachRef.current = null;
        };
      }, [reservation]);

      useEffect(() => {
        if (!active) return;
        if (syncSessionRef.current) void syncSessionRef.current();
      }, [active]);

      useEffect(() => {
        const element = stageRef.current;
        if (!element) return undefined;
        const update = () => {
          const width = element.clientWidth;
          const height = element.clientHeight;
          if (width <= 0 || height <= 0) return;
          setStageSize(prev => prev.width === width && prev.height === height ? prev : { width, height });
        };
        update();
        if (typeof ResizeObserver === 'function') {
          const observer = new ResizeObserver(update);
          observer.observe(element);
          return () => observer.disconnect();
        }
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
      }, []);

      useEffect(() => () => {
        if (detachRef.current) detachRef.current();
        if (modalAbortRef.current) modalAbortRef.current.abort();
        if (dragCleanupRef.current) dragCleanupRef.current();
        if (fabDragRef.current && typeof fabDragRef.current.cleanup === 'function') fabDragRef.current.cleanup();
      }, []);

      useEffect(() => {
        if (!loginOpenedRef.current) return;
        if (tabInfo && tabInfo.tab && tabInfo.tab.visible === false) return;
        loginOpenedRef.current = false;
        const element = guestRef.current;
        if (element) {
          try { element.reload(); } catch {}
        }
      }, [tabInfo && tabInfo.tab ? tabInfo.tab.visible : null]);

      useEffect(() => {
        if (!tabInfo || !tabInfo.tab || tabInfo.tab.visible) return;
        if (dragCleanupRef.current) dragCleanupRef.current();
        setDrag(null);
        if (fabDragRef.current && typeof fabDragRef.current.cleanup === 'function') fabDragRef.current.cleanup();
        setFabDragging(null);
        if (modalAbortRef.current) {
          modalAbortRef.current.abort();
          modalAbortRef.current = null;
        }
        setModal(null);
        setFileNotice(null);
        setToast(null);
      }, [tabInfo && tabInfo.tab ? tabInfo.tab.visible : null]);

      useEffect(() => {
        const onFocus = () => {
          if (!loginOpenedRef.current) return;
          loginOpenedRef.current = false;
          const element = guestRef.current;
          if (element) {
            try { element.reload(); } catch {}
          }
        };
        window.addEventListener('focus', onFocus);
        return () => window.removeEventListener('focus', onFocus);
      }, []);

      const closeModal = useCallback(() => {
        if (modalAbortRef.current) {
          modalAbortRef.current.abort();
          modalAbortRef.current = null;
        }
        setFileNotice(null);
        setModal(null);
      }, []);

      const openContextModal = useCallback(async () => {
        if (modalAbortRef.current) modalAbortRef.current.abort();
        const abort = new AbortController();
        modalAbortRef.current = abort;
        setModal({ kind: 'context', phase: 'loading', rounds: [], selected: new Set(), processSelected: new Set(), error: null, busy: false, actionError: null });
        try {
          const markdown = await api.fetchSessionMarkdown(abort.signal);
          if (abort.signal.aborted) return;
          const parsed = parseSessionMarkdown(markdown);
          setModal({
            kind: 'context',
            phase: 'ready',
            rounds: parsed.rounds,
            selected: new Set(parsed.rounds.map((_, index) => index)),
            processSelected: new Set(),
            error: null,
            busy: false,
            actionError: null,
          });
        } catch (error) {
          if (abort.signal.aborted) return;
          setModal({
            kind: 'context',
            phase: 'error',
            rounds: [],
            selected: new Set(),
            processSelected: new Set(),
            error: failureText(t, error),
            busy: false,
            actionError: null,
          });
        }
      }, [api, t]);

      const openFilesModal = useCallback(async () => {
        if (modalAbortRef.current) modalAbortRef.current.abort();
        const abort = new AbortController();
        modalAbortRef.current = abort;
        setFileStatus({});
        setFileNotice(null);
        setModal({ kind: 'files', phase: 'loading', files: [], accepts: [], error: null });
        try {
          let accepts = [];
          try {
            const probe = await executeGuest(runGuest(guestProbe), 3000, abort.signal);
            if (probe && Array.isArray(probe.accepts)) accepts = probe.accepts;
          } catch {}
          if (abort.signal.aborted) return;
          const listed = await api.listWorkspaceFiles(accepts, abort.signal);
          if (abort.signal.aborted) return;
          setModal({
            kind: 'files',
            phase: 'ready',
            files: listed.files,
            accepts: listed.accepts,
            error: null,
          });
        } catch (error) {
          if (abort.signal.aborted) return;
          setModal({
            kind: 'files',
            phase: 'error',
            files: [],
            accepts: [],
            error: failureText(t, error),
          });
        }
      }, [api, executeGuest, t]);

      const toggleRound = useCallback(index => {
        setModal(prev => {
          if (!prev || prev.kind !== 'context' || prev.phase !== 'ready' || prev.busy) return prev;
          const selected = new Set(prev.selected);
          if (selected.has(index)) selected.delete(index);
          else selected.add(index);
          return { ...prev, selected, actionError: null };
        });
      }, []);

      const toggleProcess = useCallback(index => {
        setModal(prev => {
          if (!prev || prev.kind !== 'context' || prev.phase !== 'ready' || prev.busy) return prev;
          const processSelected = new Set(prev.processSelected || []);
          if (processSelected.has(index)) processSelected.delete(index);
          else processSelected.add(index);
          return { ...prev, processSelected, actionError: null };
        });
      }, []);

      const toggleAllProcess = useCallback(() => {
        setModal(prev => {
          if (!prev || prev.kind !== 'context' || prev.phase !== 'ready' || prev.busy) return prev;
          const available = prev.rounds
            .map((round, index) => ({ round, index }))
            .filter(item => hasContextProcess(item.round))
            .map(item => item.index);
          const current = prev.processSelected || new Set();
          const allSelected = available.length > 0 && available.every(index => current.has(index));
          return {
            ...prev,
            processSelected: allSelected ? new Set() : new Set(available),
            actionError: null,
          };
        });
      }, []);

      const toggleAll = useCallback(() => {
        setModal(prev => {
          if (!prev || prev.kind !== 'context' || prev.phase !== 'ready' || prev.busy) return prev;
          const allSelected = prev.rounds.length > 0 && prev.selected.size === prev.rounds.length;
          return {
            ...prev,
            selected: allSelected ? new Set() : new Set(prev.rounds.map((_, index) => index)),
            actionError: null,
          };
        });
      }, []);

      const uploadGeneratedFile = useCallback((name, bytes) => {
        const perform = async () => {
          const mime = mimeForFile(name);
          if (bytes.byteLength <= UPLOAD_CHUNK_BYTES) {
            const outcome = await executeGuest(
              runGuest(guestUploadFile, [name, mime, bytesToBase64(bytes)]),
              30000,
            );
            if (!outcome || outcome.ok !== true) {
              throw new Error(outcome && outcome.reason ? outcome.reason : 'upload-failed');
            }
            return outcome;
          }
          const begin = await executeGuest(runGuest(guestUploadBegin, [name, mime]), 10000);
          if (!begin || begin.ok !== true) {
            throw new Error(begin && begin.reason ? begin.reason : 'upload-failed');
          }
          try {
            let index = 0;
            for (let offset = 0; offset < bytes.byteLength; offset += UPLOAD_CHUNK_BYTES, index += 1) {
              const chunk = bytes.subarray(offset, Math.min(offset + UPLOAD_CHUNK_BYTES, bytes.byteLength));
              const outcome = await executeGuest(runGuest(guestUploadChunk, [index, bytesToBase64(chunk)]), 15000);
              if (!outcome || outcome.ok !== true) {
                throw new Error(outcome && outcome.reason ? outcome.reason : 'upload-failed');
              }
            }
            const finish = await executeGuest(runGuest(guestUploadFinish), 30000);
            if (!finish || finish.ok !== true) {
              throw new Error(finish && finish.reason ? finish.reason : 'upload-failed');
            }
            return finish;
          } catch (error) {
            try { await executeGuest(runGuest(guestUploadAbort), 5000); } catch {}
            throw error;
          }
        };
        // The chunked guest upload keeps a single in-page buffer, so serialize uploads.
        const next = uploadChainRef.current.then(perform, perform);
        uploadChainRef.current = next.catch(() => {});
        return next;
      }, [executeGuest]);

      const importRounds = useCallback(async () => {
        if (!modal || modal.kind !== 'context' || modal.phase !== 'ready' || modal.busy) return;
        const indices = Array.from(modal.selected).sort((a, b) => a - b);
        if (indices.length === 0) return;
        const markdown = buildContextMarkdown(modal.rounds, indices, {
          roundHeading: n => t('context.round', { n }),
          user: t('context.user'),
          process: t('context.process'),
          assistant: t('context.assistant'),
        }, modal.processSelected);
        if (!markdown.trim()) {
          setModal(prev => prev && prev.kind === 'context' ? { ...prev, actionError: t('context.empty') } : prev);
          return;
        }
        const bytes = new TextEncoder().encode(markdown.trimEnd() + '\n');
        if (bytes.byteLength > MAX_FILE_BYTES) {
          setModal(prev => prev && prev.kind === 'context'
            ? { ...prev, actionError: t('context.tooLarge', { size: formatBytes(MAX_FILE_BYTES) }) }
            : prev);
          return;
        }
        const fileName = contextUploadFileName(new Date());
        setModal(prev => prev && prev.kind === 'context' ? { ...prev, busy: true, actionError: null } : prev);
        try {
          await uploadGeneratedFile(fileName, bytes);
          closeModal();
          showToast(t('context.imported', { count: indices.length, name: fileName }), 'success');
        } catch (error) {
          setModal(prev => prev && prev.kind === 'context'
            ? { ...prev, busy: false, actionError: t('context.importFailed', { message: failureText(t, error) }) }
            : prev);
        }
      }, [closeModal, modal, showToast, t, uploadGeneratedFile]);

      const uploadWorkspaceFile = useCallback(async (file, options) => {
        const quiet = Boolean(options && options.quiet);
        setFileStatus(prev => ({ ...prev, [file.path]: 'uploading' }));
        try {
          if (Number.isFinite(file.size) && file.size > MAX_FILE_BYTES) {
            throw new Error(t('toast.fileTooLarge', { size: formatBytes(MAX_FILE_BYTES) }));
          }
          const bytes = await api.readWorkspaceFile(file.path);
          if (bytes.byteLength > MAX_FILE_BYTES) {
            throw new Error(t('toast.fileTooLarge', { size: formatBytes(MAX_FILE_BYTES) }));
          }
          await uploadGeneratedFile(file.name, bytes);
          setFileStatus(prev => ({ ...prev, [file.path]: 'uploaded' }));
          if (!quiet) {
            setFileNotice(null);
            showToast(t('toast.fileUploaded', { name: file.name }), 'success');
          }
          return true;
        } catch (error) {
          setFileStatus(prev => ({ ...prev, [file.path]: 'failed' }));
          const message = t('toast.fileUploadFailed', { name: file.name, message: failureText(t, error) });
          if (!quiet) {
            setFileNotice(message);
            showToast(message, 'error');
          }
          return false;
        }
      }, [api, showToast, t, uploadGeneratedFile]);

      const uploadFolder = useCallback(async selection => {
        const plan = planFolderUpload(selection.files, fileStatus, MAX_FOLDER_UPLOAD_FILES);
        if (!plan.allowed) {
          const message = t('toast.folderTooLarge', {
            name: selection.name,
            count: plan.total,
            limit: MAX_FOLDER_UPLOAD_FILES,
          });
          setFileNotice(message);
          showToast(message, 'error');
          return;
        }
        if (plan.pending.length === 0) return;
        let uploaded = 0;
        let failed = 0;
        for (const file of plan.pending) {
          const ok = await uploadWorkspaceFile(file, { quiet: true });
          if (ok) uploaded += 1;
          else failed += 1;
        }
        if (failed > 0) {
          const message = t('toast.folderUploadFailed', { name: selection.name, failed });
          setFileNotice(message);
          showToast(message, 'error');
        } else {
          setFileNotice(null);
          showToast(t('toast.folderUploaded', { name: selection.name, count: uploaded }), 'success');
        }
      }, [fileStatus, showToast, t, uploadWorkspaceFile]);

      const uploadSelection = useCallback(selection => {
        if (selection && selection.kind === 'folder') return uploadFolder(selection);
        return uploadWorkspaceFile(selection.files[0]);
      }, [uploadFolder, uploadWorkspaceFile]);

      const importLastReply = useCallback(async () => {
        if (busyReply) return;
        setBusyReply(true);
        try {
          const outcome = await executeGuest(runGuest(guestCopyLastReply), 6000);
          if (!outcome || outcome.ok !== true) throw new Error(outcome && outcome.reason ? outcome.reason : 'no-reply');
          const reply = String(outcome.text || '').trim();
          if (!reply) throw new Error('reply-empty');
          if (!inputActions || typeof inputActions.setDraft !== 'function') throw new Error('composer-unavailable');
          const draft = String(inputDraft || '');
          const next = draft.trim() === '' ? reply : draft.replace(/\s+$/u, '') + '\n\n' + reply;
          inputActions.setDraft(next);
          if (typeof inputActions.persistDraft === 'function') inputActions.persistDraft();
          showToast(
            outcome.fallback ? t('toast.replyImportedFallback') : t('toast.replyImported'),
            outcome.fallback ? 'info' : 'success',
          );
        } catch (error) {
          showToast(t('toast.replyFailed', { message: failureText(t, error) }), 'error');
        } finally {
          setBusyReply(false);
        }
      }, [busyReply, executeGuest, inputActions, inputDraft, showToast, t]);

      const beginSelectionDrag = useCallback((selection, event) => {
        if (event.button !== 0 || !guestRef.current) {
          if (!guestRef.current) showToast(t('toast.webNotReady'), 'error');
          return;
        }
        if (dragCleanupRef.current) dragCleanupRef.current();
        const row = event.currentTarget;
        const pointerId = event.pointerId;
        const startX = event.clientX;
        const startY = event.clientY;
        let active = false;
        const update = moveEvent => {
          if (moveEvent.pointerId !== pointerId) return;
          if (!active && Math.hypot(moveEvent.clientX - startX, moveEvent.clientY - startY) < 6) return;
          if (!active) {
            active = true;
            try { row.setPointerCapture(pointerId); } catch {}
          }
          if (active) moveEvent.preventDefault();
          const rect = webviewRect();
          const over = Boolean(rect &&
            moveEvent.clientX >= rect.left && moveEvent.clientX <= rect.left + rect.width &&
            moveEvent.clientY >= rect.top && moveEvent.clientY <= rect.top + rect.height);
          setDrag({ selection, name: selection.name, x: moveEvent.clientX, y: moveEvent.clientY, over, rect: over ? rect : null });
        };
        const cleanup = () => {
          window.removeEventListener('pointermove', update);
          window.removeEventListener('pointerup', finish);
          window.removeEventListener('pointercancel', cancel);
          dragCleanupRef.current = null;
        };
        const finish = upEvent => {
          if (upEvent.pointerId !== pointerId) return;
          cleanup();
          if (!active) return;
          const rect = webviewRect();
          const over = Boolean(rect &&
            upEvent.clientX >= rect.left && upEvent.clientX <= rect.left + rect.width &&
            upEvent.clientY >= rect.top && upEvent.clientY <= rect.top + rect.height);
          setDrag(null);
          if (over) void uploadSelection(selection);
        };
        const cancel = cancelEvent => {
          if (cancelEvent.pointerId !== pointerId) return;
          cleanup();
          if (active) setDrag(null);
        };
        dragCleanupRef.current = cleanup;
        window.addEventListener('pointermove', update);
        window.addEventListener('pointerup', finish);
        window.addEventListener('pointercancel', cancel);
      }, [showToast, t, uploadSelection, webviewRect]);

      const retryWeb = useCallback(() => {
        setRetry(value => value + 1);
      }, []);

      const refreshPage = useCallback(() => {
        const element = guestRef.current;
        if (!element) {
          showToast(t('toast.webNotReady'), 'error');
          return;
        }
        try {
          element.reload();
        } catch {
          showToast(t('web.loadErrorHint'), 'error');
        }
      }, [showToast, t]);

      const retryModal = useCallback(() => {
        if (!modal) return;
        if (modal.kind === 'context') openContextModal();
        else openFilesModal();
      }, [modal, openContextModal, openFilesModal]);

      const beginFabInteraction = event => {
        if (event.button !== 0) return;
        const stage = stageRef.current;
        if (!stage) return;
        const width = stage.clientWidth;
        const height = stage.clientHeight;
        if (width <= 0 || height <= 0) return;
        const box = floatFabBox(fabPos, width, height);
        const bar = event.currentTarget;
        const pointerId = event.pointerId;
        const startX = event.clientX;
        const startY = event.clientY;
        const active = {
          pointerId,
          startX,
          startY,
          x: box.x,
          y: box.y,
          vertical: box.vertical,
          width,
          height,
          moved: false,
          current: null,
          cleanup: null,
        };
        const cleanup = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onCancel);
          if (fabDragRef.current === active) fabDragRef.current = null;
        };
        const onMove = moveEvent => {
          if (moveEvent.pointerId !== pointerId) return;
          const dx = moveEvent.clientX - startX;
          const dy = moveEvent.clientY - startY;
          if (!active.moved) {
            if (Math.hypot(dx, dy) < 5) return;
            active.moved = true;
            try { bar.setPointerCapture(pointerId); } catch {}
          }
          moveEvent.preventDefault();
          const size = floatFabSize(active.vertical);
          active.current = {
            x: clampFloatValue(active.x + dx, FLOAT_FAB_MARGIN, Math.max(FLOAT_FAB_MARGIN, active.width - size.width - FLOAT_FAB_MARGIN)),
            y: clampFloatValue(active.y + dy, FLOAT_FAB_MARGIN, Math.max(FLOAT_FAB_MARGIN, active.height - size.height - FLOAT_FAB_MARGIN)),
            vertical: active.vertical,
          };
          setFabDragging(active.current);
        };
        const onUp = upEvent => {
          if (upEvent.pointerId !== pointerId) return;
          cleanup();
          if (active.moved) {
            const drop = active.current || { x: active.x, y: active.y };
            const snapped = snapFloatFab(drop.x, drop.y, active.width, active.height, active.vertical);
            floatFabStore.set(snapped);
            setFabDragging(null);
            fabSuppressClickRef.current = true;
            setTimeout(() => { fabSuppressClickRef.current = false; }, 0);
          } else {
            setFabDragging(null);
          }
        };
        const onCancel = cancelEvent => {
          if (cancelEvent.pointerId !== pointerId) return;
          cleanup();
          setFabDragging(null);
        };
        active.cleanup = cleanup;
        if (fabDragRef.current && typeof fabDragRef.current.cleanup === 'function') fabDragRef.current.cleanup();
        fabDragRef.current = active;
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onCancel);
      };

      const suppressFabClick = event => {
        if (!fabSuppressClickRef.current) return;
        event.preventDefault();
        event.stopPropagation();
        fabSuppressClickRef.current = false;
      };

      const fabVertical = fabDragging
        ? Boolean(fabDragging.vertical)
        : Boolean(fabPos && (fabPos.side === 'left' || fabPos.side === 'right'));
      const fabSide = fabPos && (fabPos.side === 'left' || fabPos.side === 'right') ? fabPos.side : null;
      const fabProps = {
        className: 'dsw-fab-bar dsw-fab-bar-floating'
          + (fabVertical ? ' dsw-fab-bar-vertical' : '')
          + (fabVertical && fabSide ? ' dsw-fab-bar-side-' + fabSide : '')
          + (fabDragging ? ' dsw-fab-bar-dragging' : ''),
        style: fabDragging
          ? {
              left: fabDragging.x + 'px',
              top: fabDragging.y + 'px',
              right: 'auto',
              bottom: 'auto',
              transform: 'none',
            }
          : floatFabStyle(fabPos, stageSize.width, stageSize.height),
        onPointerDown: beginFabInteraction,
        onClickCapture: suppressFabClick,
      };

      if (!api.desktop) {
        return h('div', { className: 'dsw-root dsw-fallback' },
          h('div', { className: 'dsw-fallback-card' },
            h(ChatGlyph, { size: 30 }),
            h('h2', null, t('web.desktopOnlyTitle')),
            h('p', null, t('web.desktopOnlyDescription')),
            h('button', {
              type: 'button',
              className: 'dsw-btn dsw-btn-primary',
              onClick: () => { window.open(DEEPSEEK_URL, '_blank', 'noopener,noreferrer'); },
            }, t('web.openExternal')))
        );
      }

      const stage = h('div', { className: 'dsw-stage', ref: stageRef },
        reservation ? h('webview', {
          key: reservation.lease,
          ref: attachGuest,
          className: 'dsw-webview',
          name: reservation.lease,
          partition: reservation.partition,
          useragent: GUEST_USER_AGENT || undefined,
          src: 'about:blank#' + reservation.lease,
          allowpopups: '',
          'aria-label': t('web.aria'),
        }) : null,
        (!reservation || (!webState.loaded && !webState.error))
          ? h('div', { className: 'dsw-overlay' }, h(Spinner), h('p', { className: 'dsw-overlay-label' }, t('web.loading')))
          : null,
        webState.error
          ? h('div', { className: 'dsw-overlay' },
              h('div', { className: 'dsw-error-card' },
                h(ErrorIcon, { size: 24 }),
                h('span', { className: 'dsw-error-title' }, t('web.loadErrorTitle')),
                h('p', { className: 'dsw-error-hint' }, t('web.loadErrorHint')),
                h('code', { className: 'dsw-error-detail' }, webState.error),
                h('button', { type: 'button', className: 'dsw-btn dsw-btn-primary', onClick: retryWeb }, t('web.retry'))))
          : null,
        webState.loading && webState.loaded && !webState.error
          ? h('div', { className: 'dsw-progress', 'aria-hidden': 'true' })
          : null,
        reservation && webState.loaded && !webState.error
          ? h('div', { ...fabProps, role: 'toolbar', 'aria-label': t('actions.aria') },
              h('button', {
                type: 'button',
                className: 'dsw-fab',
                'aria-label': t('action.importContext'),
                'data-label': t('action.importContext'),
                onClick: openContextModal,
              }, h(ContextIcon, { size: 18 })),
              h('button', {
                type: 'button',
                className: 'dsw-fab',
                'aria-label': t('action.importFiles'),
                'data-label': t('action.importFiles'),
                onClick: openFilesModal,
              }, h(FilesIcon, { size: 18 })),
              h('button', {
                type: 'button',
                className: 'dsw-fab',
                'aria-label': t('action.importReply'),
                'data-label': t('action.importReply'),
                disabled: busyReply,
                onClick: importLastReply,
              }, busyReply ? h(Spinner, { small: true }) : h(ReplyIcon, { size: 18 })),
              h('button', {
                type: 'button',
                className: 'dsw-fab',
                'aria-label': t('action.refresh'),
                'data-label': t('action.refresh'),
                onClick: refreshPage,
              }, h(RefreshIcon, { size: 18 })))
          : null
      );

      let modalElement = null;
      if (modal) {
        const dialogBusy = Boolean(modal.busy) || Boolean(drag);
        if (modal.kind === 'context') {
          const allSelected = modal.rounds.length > 0 && modal.selected.size === modal.rounds.length;
          const processIndices = modal.rounds
            .map((round, index) => ({ round, index }))
            .filter(item => hasContextProcess(item.round))
            .map(item => item.index);
          const selectedProcess = modal.processSelected || new Set();
          const allProcessSelected = processIndices.length > 0 && processIndices.every(index => selectedProcess.has(index));
          let footer;
          if (modal.phase === 'loading') {
            footer = h('div', { className: 'dsw-footer-group' },
              h('button', { type: 'button', className: 'dsw-btn dsw-btn-outline', onClick: closeModal }, t('modal.close')));
          } else if (modal.phase === 'error') {
            footer = h(React.Fragment, null,
              h('div', { className: 'dsw-footer-group' },
                h('button', { type: 'button', className: 'dsw-btn dsw-btn-outline', onClick: closeModal }, t('context.cancel'))),
              h('div', { className: 'dsw-footer-group' },
                h('button', { type: 'button', className: 'dsw-btn dsw-btn-outline', onClick: retryModal }, t('context.retry'))));
          } else if (modal.rounds.length === 0) {
            footer = h('div', { className: 'dsw-footer-group' },
              h('button', { type: 'button', className: 'dsw-btn dsw-btn-outline', onClick: closeModal }, t('modal.close')));
          } else {
            footer = h(React.Fragment, null,
              h('div', { className: 'dsw-footer-group' },
                h('button', {
                  type: 'button',
                  className: 'dsw-btn dsw-btn-ghost dsw-btn-sm',
                  onClick: toggleAll,
                  disabled: modal.busy,
                }, allSelected ? t('context.clearAll') : t('context.selectAll')),
                processIndices.length > 0
                  ? h('button', {
                      type: 'button',
                      className: 'dsw-btn dsw-btn-ghost dsw-btn-sm',
                      onClick: toggleAllProcess,
                      disabled: modal.busy,
                      'aria-pressed': allProcessSelected ? 'true' : 'false',
                    }, allProcessSelected ? t('context.clearProcessAll') : t('context.processAll'))
                  : null,
                h('span', { className: 'dsw-round-count' }, t('context.selectedCount', { selected: modal.selected.size, total: modal.rounds.length }))),
              h('div', { className: 'dsw-footer-group' },
                h('button', { type: 'button', className: 'dsw-btn dsw-btn-outline', onClick: closeModal, disabled: modal.busy }, t('context.cancel')),
                h('button', {
                  type: 'button',
                  className: 'dsw-btn dsw-btn-primary',
                  disabled: modal.busy || modal.selected.size === 0,
                  onClick: importRounds,
                }, modal.busy ? h(Spinner, { small: true }) : null, modal.busy ? t('context.importing') : t('context.import'))));
          }
          modalElement = h(ModalShell, {
            title: t('context.title'),
            description: t('context.description'),
            onClose: closeModal,
            closeLabel: t('modal.close'),
            busy: dialogBusy,
            notice: modal.actionError
              ? h('p', { className: 'dsw-inline-error', role: 'alert' }, modal.actionError)
              : null,
            footer,
          }, h(ContextBody, {
            t,
            state: modal,
            onToggle: toggleRound,
            onToggleProcess: toggleProcess,
          }));
        } else {
          let footer;
          if (modal.phase === 'loading') {
            footer = h('div', { className: 'dsw-footer-group' },
              h('button', { type: 'button', className: 'dsw-btn dsw-btn-outline', onClick: closeModal, disabled: dialogBusy }, t('files.close')));
          } else if (modal.phase === 'error') {
            footer = h(React.Fragment, null,
              h('div', { className: 'dsw-footer-group' },
                h('button', { type: 'button', className: 'dsw-btn dsw-btn-outline', onClick: closeModal, disabled: dialogBusy }, t('files.close'))),
              h('div', { className: 'dsw-footer-group' },
                h('button', { type: 'button', className: 'dsw-btn dsw-btn-outline', onClick: retryModal, disabled: dialogBusy }, t('files.retry'))));
          } else {
            footer = h('div', { className: 'dsw-footer-group' },
              h('button', { type: 'button', className: 'dsw-btn dsw-btn-outline', onClick: closeModal, disabled: dialogBusy }, t('files.close')));
          }
          modalElement = h(ModalShell, {
            title: t('files.title'),
            description: t('files.description'),
            onClose: closeModal,
            closeLabel: t('modal.close'),
            busy: dialogBusy,
            notice: fileNotice
              ? h('p', { className: 'dsw-inline-error', role: 'alert' }, fileNotice)
              : null,
            footer,
          }, h(FilesBody, {
            t,
            state: modal,
            status: fileStatus,
            onUpload: uploadSelection,
            onBeginDrag: beginSelectionDrag,
          }));
        }
      }

      return h('div', { className: 'dsw-root', 'data-dsw-deepseek-sidebar-chat': '' },
        stage,
        toast
          ? h('div', {
              className: 'dsw-toast dsw-toast-' + toast.tone,
              role: toast.tone === 'error' ? 'alert' : 'status',
              'aria-live': toast.tone === 'error' ? 'assertive' : 'polite',
            },
            h('span', { className: 'dsw-toast-icon' }, h(ToastIcon, { tone: toast.tone })),
            h('span', null, toast.message))
          : null,
        modalElement,
        drag
          ? createPortal(h(React.Fragment, null,
              h('div', {
                className: 'dsw-drag-ghost',
                style: { left: Math.min(drag.x + 12, window.innerWidth - 160) + 'px', top: Math.min(drag.y + 12, window.innerHeight - 48) + 'px' },
              },
              drag.selection.kind === 'folder' ? h(FolderIcon, { size: 14 }) : h(FilesIcon, { size: 14 }),
              h('span', { className: 'dsw-drag-ghost-name' }, drag.name)),
              drag.over && drag.rect
                ? h('div', {
                    className: 'dsw-drop-zone',
                    style: {
                      left: drag.rect.left + 'px',
                      top: drag.rect.top + 'px',
                      width: drag.rect.width + 'px',
                      height: drag.rect.height + 'px',
                    },
                  }, h('span', { className: 'dsw-drop-zone-label' }, h(FilesIcon, { size: 14 }), t('files.releaseToUpload')))
                : null
            ), document.body)
          : null
      );
    }

    const FLOAT_TAB_INFO = { tab: { visible: true } };
    function useFloatTabInfo() {
      return FLOAT_TAB_INFO;
    }
    const FLOAT_RECT_KEY = 'dsh.deepseek-sidebar-chat.float.rect.v1';
    const FLOAT_MIN_WIDTH = 280;
    const FLOAT_MIN_HEIGHT = 220;

    function readFloatRect() {
      try {
        const value = JSON.parse(localStorage.getItem(FLOAT_RECT_KEY) || 'null');
        if (!value || ![value.x, value.y, value.w, value.h].every(Number.isFinite)) return null;
        return {
          x: value.x,
          y: value.y,
          w: Math.max(FLOAT_MIN_WIDTH, value.w),
          h: Math.max(FLOAT_MIN_HEIGHT, value.h),
        };
      } catch {
        return null;
      }
    }

    function writeFloatRect(rect) {
      try { localStorage.setItem(FLOAT_RECT_KEY, JSON.stringify(rect)); } catch {}
    }

    function clampFloatRect(rect, layout) {
      const margin = 8;
      const vw = layout.viewportWidth || window.innerWidth;
      const vh = layout.viewportHeight || window.innerHeight;
      const minX = (layout.left ?? 0) + margin;
      const rightEdge = (layout.right ?? vw) - margin;
      const minY = (layout.top ?? 0) + margin;
      const bottomEdge = (layout.bottom ?? vh) - margin;
      const maxW = Math.max(200, rightEdge - minX);
      const minW = Math.min(FLOAT_MIN_WIDTH, maxW);
      const w = Math.min(Math.max(rect.w, minW), maxW);
      const maxH = Math.max(160, bottomEdge - minY);
      const minH = Math.min(FLOAT_MIN_HEIGHT, maxH);
      const h = Math.min(Math.max(rect.h, minH), maxH);
      const x = Math.min(Math.max(rect.x, minX), Math.max(minX, rightEdge - w));
      const y = Math.min(Math.max(rect.y, minY), Math.max(minY, bottomEdge - h));
      return { x, y, w, h };
    }

    function defaultFloatRect(layout) {
      const vw = layout.viewportWidth || window.innerWidth;
      const vh = layout.viewportHeight || window.innerHeight;
      const left = layout.mainLeft ?? layout.left ?? 0;
      const right = layout.mainRight ?? layout.right ?? vw;
      const top = layout.top ?? 0;
      const bottom = layout.bottom ?? vh;
      const w = Math.min(420, Math.max(FLOAT_MIN_WIDTH, right - left - 48));
      const h = Math.min(660, Math.floor((bottom - top) * 0.72));
      return clampFloatRect({
        x: right - 16 - w,
        y: top + (bottom - top - h) / 2,
        w,
        h,
      }, layout);
    }

    const FLOAT_FAB_KEY = 'dsh.deepseek-sidebar-chat.float.actions.v2';
    const FLOAT_FAB_WIDTH = 160;
    const FLOAT_FAB_HEIGHT = 46;
    const FLOAT_FAB_MARGIN = 8;

    function readFloatFab() {
      try {
        const value = JSON.parse(localStorage.getItem(FLOAT_FAB_KEY) || 'null');
        if (!value || !['top', 'bottom', 'left', 'right'].includes(value.side) || !Number.isFinite(value.pos)) return null;
        return { side: value.side, pos: value.pos };
      } catch {
        return null;
      }
    }

    function writeFloatFab(pos) {
      try { localStorage.setItem(FLOAT_FAB_KEY, JSON.stringify(pos)); } catch {}
    }

    const floatFabStore = (() => {
      let pos = readFloatFab();
      const listeners = new Set();
      return {
        get: () => pos,
        subscribe(listener) {
          listeners.add(listener);
          return () => { listeners.delete(listener); };
        },
        set(next) {
          if (pos && next && pos.side === next.side && pos.pos === next.pos) return;
          pos = next;
          writeFloatFab(next);
          for (const listener of Array.from(listeners)) listener();
        },
      };
    })();

    function useFloatFabPos() {
      const [pos, setPos] = useState(() => floatFabStore.get());
      useEffect(() => {
        const sync = () => setPos(floatFabStore.get());
        sync();
        return floatFabStore.subscribe(sync);
      }, []);
      return pos;
    }

    function clampFloatValue(value, min, max) {
      return Math.min(Math.max(value, min), Math.max(min, max));
    }

    function floatFabSize(sideOrVertical) {
      const vertical = sideOrVertical === true || sideOrVertical === 'left' || sideOrVertical === 'right';
      return vertical
        ? { width: FLOAT_FAB_HEIGHT, height: FLOAT_FAB_WIDTH, vertical: true }
        : { width: FLOAT_FAB_WIDTH, height: FLOAT_FAB_HEIGHT, vertical: false };
    }

    function fallbackFloatLayout() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      return {
        left: 0,
        right: vw,
        top: 0,
        bottom: vh,
        viewportWidth: vw,
        viewportHeight: vh,
        hidden: false,
        mainLeft: 0,
        mainRight: vw,
        rightbarExpanded: false,
        fullscreen: false,
      };
    }

    function floatFabBox(pos, width, height) {
      const margin = FLOAT_FAB_MARGIN;
      if (width <= 0 || height <= 0) return { x: 0, y: margin, vertical: false };
      if (!pos) return { x: width / 2 - FLOAT_FAB_WIDTH / 2, y: margin, vertical: false };
      const size = floatFabSize(pos.side);
      if (size.vertical) {
        const centerMin = margin + size.height / 2;
        const centerMax = Math.max(centerMin, height - margin - size.height / 2);
        const y = clampFloatValue(pos.pos, centerMin, centerMax) - size.height / 2;
        return { x: pos.side === 'left' ? margin : width - margin - size.width, y, vertical: true };
      }
      const centerMin = margin + size.width / 2;
      const centerMax = Math.max(centerMin, width - margin - size.width / 2);
      const x = clampFloatValue(pos.pos, centerMin, centerMax) - size.width / 2;
      switch (pos.side) {
        case 'top':
          return { x, y: margin, vertical: false };
        case 'bottom':
          return { x, y: height - margin - size.height, vertical: false };
        default:
          return { x: width / 2 - FLOAT_FAB_WIDTH / 2, y: margin, vertical: false };
      }
    }

    function floatFabStyle(pos, width, height) {
      const margin = FLOAT_FAB_MARGIN;
      if (width <= 0 || height <= 0 || !pos) return { left: '50%', top: margin + 'px', transform: 'translateX(-50%)' };
      const size = floatFabSize(pos.side);
      if (size.vertical) {
        const box = floatFabBox(pos, width, height);
        const top = box.y + size.height / 2;
        return pos.side === 'left'
          ? { left: margin + 'px', right: 'auto', top: top + 'px', transform: 'translateY(-50%)' }
          : { left: 'auto', right: margin + 'px', top: top + 'px', transform: 'translateY(-50%)' };
      }
      const box = floatFabBox(pos, width, height);
      const left = box.x + size.width / 2;
      switch (pos.side) {
        case 'top':
          return { left: left + 'px', top: margin + 'px', bottom: 'auto', transform: 'translateX(-50%)' };
        case 'bottom':
          return { left: left + 'px', top: 'auto', bottom: margin + 'px', transform: 'translateX(-50%)' };
        default:
          return { left: '50%', top: margin + 'px', transform: 'translateX(-50%)' };
      }
    }

    function snapFloatFab(x, y, width, height, vertical) {
      const margin = FLOAT_FAB_MARGIN;
      const size = floatFabSize(vertical);
      const maxX = Math.max(margin, width - size.width - margin);
      const maxY = Math.max(margin, height - size.height - margin);
      const left = clampFloatValue(x, margin, maxX);
      const top = clampFloatValue(y, margin, maxY);
      const centerX = left + size.width / 2;
      const centerY = top + size.height / 2;
      const distances = {
        top: centerY,
        bottom: height - centerY,
        left: centerX,
        right: width - centerX,
      };
      let side = 'top';
      for (const key of ['bottom', 'left', 'right']) {
        if (distances[key] < distances[side]) side = key;
      }
      if (side === 'top' || side === 'bottom') {
        const horizontal = floatFabSize(false);
        return {
          side,
          pos: clampFloatValue(centerX, margin + horizontal.width / 2, width - margin - horizontal.width / 2),
        };
      }
      const verticalSize = floatFabSize(true);
      return {
        side,
        pos: clampFloatValue(centerY, margin + verticalSize.height / 2, height - margin - verticalSize.height / 2),
      };
    }

    const floatStore = (() => {
      let state = { open: false, api: null, sessionId: null, inputActions: null };
      const listeners = new Set();
      return {
        get: () => state,
        subscribe(listener) {
          listeners.add(listener);
          return () => { listeners.delete(listener); };
        },
        update(patch) {
          let changed = false;
          for (const key of Object.keys(patch)) {
            if (state[key] !== patch[key]) {
              changed = true;
              break;
            }
          }
          if (!changed) return;
          state = { ...state, ...patch };
          for (const listener of Array.from(listeners)) listener();
        },
      };
    })();

    const floatDraftStore = (() => {
      let draft = '';
      const listeners = new Set();
      return {
        get: () => draft,
        subscribe(listener) {
          listeners.add(listener);
          return () => { listeners.delete(listener); };
        },
        set(next) {
          if (draft === next) return;
          draft = next;
          for (const listener of Array.from(listeners)) listener();
        },
      };
    })();

    function useFloatStoreState() {
      const [state, setState] = useState(() => floatStore.get());
      useEffect(() => {
        const sync = () => setState(floatStore.get());
        sync();
        return floatStore.subscribe(sync);
      }, []);
      return state;
    }

    function useFloatBridgeInput(selector) {
      const state = useFloatStoreState();
      const [draft, setDraft] = useState(() => floatDraftStore.get());
      useEffect(() => {
        if (!state.open) return undefined;
        const sync = () => setDraft(floatDraftStore.get());
        sync();
        return floatDraftStore.subscribe(sync);
      }, [state.open]);
      return selector({ draft });
    }

    function DeepSeekFloatHeaderTrigger({ t, floatApi, sessionId, useInput, inputActions }) {
      const state = useFloatStoreState();
      const inputDraft = useInput(s => s.draft);
      useEffect(() => {
        const current = floatStore.get();
        const sameSession = current.sessionId === sessionId && current.api;
        floatStore.update({
          api: sameSession ? current.api : floatApi,
          sessionId,
          inputActions: sameSession ? current.inputActions : inputActions,
        });
      }, [floatApi, sessionId, inputActions]);
      useEffect(() => {
        floatDraftStore.set(inputDraft);
      }, [inputDraft]);
      const label = state.open ? t('float.close') : t('float.open');
      return h('button', {
        type: 'button',
        className: 'dsw-float-trigger',
        'aria-label': label,
        'aria-pressed': state.open ? 'true' : 'false',
        title: label,
        onClick: () => floatStore.update({ open: !floatStore.get().open }),
      }, h(ChatGlyph, { size: 16 }));
    }

    function DeepSeekFloatOverlay({ t }) {
      const store = useFloatStoreState();
      const open = store.open;
      const [mounted, setMounted] = useState(false);
      const [layout, setLayout] = useState(fallbackFloatLayout);
      const [rect, setRect] = useState(readFloatRect);
      const rectRef = useRef(rect);
      const dragRef = useRef(null);
      rectRef.current = rect;

      useEffect(() => {
        if (open) setMounted(true);
      }, [open]);

      useEffect(() => {
        let frame = null;
        let frameObserver = null;
        let resizeObserver = null;
        let parentObserver = null;
        let rootObserver = null;
        let raf = null;
        const findFrame = () => document.querySelector('[data-shell-overlay]')?.parentElement || null;
        const disconnect = observer => {
          if (observer) observer.disconnect();
          return null;
        };
        const watchRoot = () => {
          if (rootObserver || typeof MutationObserver !== 'function' || !document.body) return;
          rootObserver = new MutationObserver(schedule);
          rootObserver.observe(document.body, { childList: true, subtree: true });
        };
        const bindFrame = next => {
          frameObserver = disconnect(frameObserver);
          resizeObserver = disconnect(resizeObserver);
          parentObserver = disconnect(parentObserver);
          frame = next;
          if (!frame) {
            watchRoot();
            return;
          }
          rootObserver = disconnect(rootObserver);
          if (typeof MutationObserver !== 'function') return;
          frameObserver = new MutationObserver(schedule);
          frameObserver.observe(frame, {
            attributes: true,
            attributeFilter: ['style', 'data-rightbar-collapsed', 'data-rightbar-fullscreen'],
          });
          if (typeof ResizeObserver === 'function') {
            resizeObserver = new ResizeObserver(schedule);
            resizeObserver.observe(frame);
          }
          const parent = frame.parentElement;
          if (parent) {
            parentObserver = new MutationObserver(schedule);
            parentObserver.observe(parent, { childList: true });
          }
        };
        const measure = () => {
          raf = null;
          const nextFrame = frame && frame.isConnected ? frame : findFrame();
          if (nextFrame !== frame) bindFrame(nextFrame);
          if (!frame) {
            const next = fallbackFloatLayout();
            setLayout(prev => Object.keys(next).every(key => prev[key] === next[key]) ? prev : next);
            return;
          }
          const frameRect = frame.getBoundingClientRect();
          const frameStyle = getComputedStyle(frame);
          const columns = frameStyle.gridTemplateColumns.trim().split(/\s+/u).map(value => parseFloat(value)).filter(Number.isFinite);
          const resolved = columns.length >= 3;
          const rightbarExpanded = resolved && !frame.hasAttribute('data-rightbar-collapsed');
          const mainLeft = frameRect.left + (resolved ? columns[0] : 0);
          const mainRight = frameRect.right - (rightbarExpanded ? columns[columns.length - 1] : 0);
          const fullscreen = frame.hasAttribute('data-rightbar-fullscreen');
          const titlebarHeight = parseFloat(frameStyle.paddingTop) || 0;
          const top = frameRect.top + titlebarHeight;
          const available = Math.max(0, frameRect.width);
          const availableH = Math.max(0, frameRect.bottom - top);
          const hidden = available < 220 || availableH < 160;
          const next = {
            left: frameRect.left,
            right: frameRect.right,
            top,
            bottom: frameRect.bottom,
            viewportWidth: window.innerWidth,
            viewportHeight: window.innerHeight,
            hidden,
            mainLeft,
            mainRight,
            rightbarExpanded,
            fullscreen,
          };
          setLayout(prev => Object.keys(next).every(key => prev[key] === next[key]) ? prev : next);
        };
        const schedule = () => {
          if (raf === null) raf = requestAnimationFrame(measure);
        };
        measure();
        window.addEventListener('resize', schedule);
        return () => {
          if (raf !== null) cancelAnimationFrame(raf);
          frameObserver = disconnect(frameObserver);
          resizeObserver = disconnect(resizeObserver);
          parentObserver = disconnect(parentObserver);
          rootObserver = disconnect(rootObserver);
          window.removeEventListener('resize', schedule);
        };
      }, []);

      useEffect(() => {
        if (!open || rect) return;
        const next = defaultFloatRect(layout);
        rectRef.current = next;
        setRect(next);
        writeFloatRect(next);
      }, [open, rect, layout]);

      useEffect(() => {
        if (!open) return undefined;
        const onPointerDown = event => {
          const target = event.target;
          if (target && typeof target.closest === 'function' &&
            target.closest('.dsw-float-window, .dsw-float-trigger, .dsw-float-edge, .dsw-modal-root')) return;
          floatStore.update({ open: false });
        };
        document.addEventListener('pointerdown', onPointerDown, true);
        return () => document.removeEventListener('pointerdown', onPointerDown, true);
      }, [open]);

      useEffect(() => {
        if (!open) return undefined;
        const onKeyDown = event => {
          if (event.key !== 'Escape' || event.defaultPrevented) return;
          floatStore.update({ open: false });
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
      }, [open]);

      const shown = clampFloatRect(rect || defaultFloatRect(layout), layout);

      const beginInteraction = (mode, event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        event.stopPropagation();
        dragRef.current = {
          mode,
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          rect: shown,
        };
        try { event.currentTarget.setPointerCapture(event.pointerId); } catch {}
      };

      const moveInteraction = event => {
        const active = dragRef.current;
        if (!active || active.pointerId !== event.pointerId) return;
        event.preventDefault();
        const dx = event.clientX - active.startX;
        const dy = event.clientY - active.startY;
        const base = active.rect;
        let next;
        switch (active.mode) {
          case 'move':
            next = { ...base, x: base.x + dx, y: base.y + dy };
            break;
          case 'e':
            next = { ...base, w: base.w + dx };
            break;
          case 'w': {
            const w = Math.max(FLOAT_MIN_WIDTH, base.w - dx);
            next = { ...base, w, x: base.x + base.w - w };
            break;
          }
          case 's':
            next = { ...base, h: base.h + dy };
            break;
          case 'se':
            next = { ...base, w: base.w + dx, h: base.h + dy };
            break;
          case 'sw': {
            const w = Math.max(FLOAT_MIN_WIDTH, base.w - dx);
            next = { ...base, w, x: base.x + base.w - w, h: base.h + dy };
            break;
          }
          case 'ne': {
            const h = Math.max(FLOAT_MIN_HEIGHT, base.h - dy);
            next = { ...base, w: base.w + dx, h, y: base.y + base.h - h };
            break;
          }
          case 'nw': {
            const w = Math.max(FLOAT_MIN_WIDTH, base.w - dx);
            const h = Math.max(FLOAT_MIN_HEIGHT, base.h - dy);
            next = { ...base, w, h, x: base.x + base.w - w, y: base.y + base.h - h };
            break;
          }
          default:
            return;
        }
        const clamped = clampFloatRect(next, layout);
        rectRef.current = clamped;
        setRect(clamped);
      };

      const endInteraction = event => {
        const active = dragRef.current;
        if (!active) return;
        if (event && event.pointerId !== undefined && event.pointerId !== active.pointerId) return;
        dragRef.current = null;
        if (rectRef.current) writeFloatRect(rectRef.current);
      };

      const handleLabel = t('float.open');
      const edgeHandle = createPortal(h('button', {
        type: 'button',
        className: 'dsw-float-edge',
        'aria-label': handleLabel,
        'aria-pressed': open ? 'true' : 'false',
        title: handleLabel,
        style: {
          right: (layout.viewportWidth - layout.mainRight + 16) + 'px',
          display: open || layout.hidden || layout.rightbarExpanded || layout.fullscreen || !store.api ? 'none' : undefined,
        },
        onClick: () => floatStore.update({ open: true }),
      }, h(ChatGlyph, { size: 16 })), document.body);

      const resizeModes = ['nw', 'ne', 'sw', 'se', 'w', 'e', 's'];
      const windowElement = mounted && store.api ? h('div', {
        className: 'dsw-float-window',
        role: 'dialog',
        'aria-label': t('web.aria'),
        style: {
          left: shown.x + 'px',
          top: shown.y + 'px',
          width: shown.w + 'px',
          height: shown.h + 'px',
          display: open && !layout.hidden ? 'flex' : 'none',
        },
        onPointerMove: moveInteraction,
        onPointerUp: endInteraction,
        onPointerCancel: endInteraction,
        onLostPointerCapture: endInteraction,
      },
      h('div', {
        className: 'dsw-float-drag',
        onPointerDown: event => beginInteraction('move', event),
      }),
      ...resizeModes.map(mode => h('div', {
        key: mode,
        className: 'dsw-float-resize dsw-float-resize-' + mode,
        onPointerDown: event => beginInteraction(mode, event),
      })),
      h('div', { className: 'dsw-float-body' },
        h(DeepSeekTab, {
          t,
          api: store.api,
          useInput: useFloatBridgeInput,
          inputActions: store.inputActions,
          useTabInfo: useFloatTabInfo,
          sessionId: store.sessionId,
          active: open && !layout.hidden,
        })
      )) : null;

      return h(React.Fragment, null, edgeHandle, windowElement ? createPortal(windowElement, document.body) : null);
    }

    function apply(ctx) {
      const t = ctx.locale.bind(NS);
      const browser = desktopBrowser();
      let sharedChatRemote = null;
      const sharedChatWaiters = new Set();
      const waitForSharedChatRemote = (timeoutMs, signal) => {
        if (sharedChatRemote) return Promise.resolve(sharedChatRemote);
        if (signal && signal.aborted) return Promise.resolve(null);
        return new Promise(resolve => {
          let settled = false;
          let timer = null;
          const finish = value => {
            if (settled) return;
            settled = true;
            if (timer !== null) clearTimeout(timer);
            sharedChatWaiters.delete(onReady);
            if (signal) signal.removeEventListener?.('abort', onAbort);
            resolve(value);
          };
          const onReady = value => finish(value);
          const onAbort = () => finish(null);
          sharedChatWaiters.add(onReady);
          if (signal) signal.addEventListener?.('abort', onAbort, { once: true });
          timer = setTimeout(() => finish(null), timeoutMs);
        });
      };
      const resolveSharedAuthorization = async signal => {
        const remote = await waitForSharedChatRemote(1200, signal);
        const endpoint = remote && remote.dshDeepseekChat;
        if (!endpoint || typeof endpoint.authorization !== 'function') return null;
        try {
          const result = await endpoint.authorization(sharedClientMetadata(), signal);
          if (result && result.ok === true && result.value &&
            result.value.status === 'authorized' &&
            typeof result.value.accountId === 'string' && result.value.accountId !== '') {
            return result.value;
          }
        } catch {}
        return null;
      };
      const loadSharedWebsiteSession = async signal => {
        const remote = await waitForSharedChatRemote(1200, signal);
        const endpoint = remote && remote.dshDeepseekChat;
        if (!endpoint || typeof endpoint.loadWebsiteSession !== 'function') return null;
        const authorization = await resolveSharedAuthorization(signal);
        if (!authorization || typeof authorization.epoch !== 'string' || authorization.epoch === '') return null;
        try {
          const result = await endpoint.loadWebsiteSession(sharedClientMetadata(), authorization.epoch, signal);
          return result && result.ok === true ? normalizeWebsiteSession(result.value) : null;
        } catch {
          return null;
        }
      };
      const saveSharedWebsiteSession = async (session, signal) => {
        const remote = await waitForSharedChatRemote(1200, signal);
        const endpoint = remote && remote.dshDeepseekChat;
        if (!endpoint || typeof endpoint.saveWebsiteSession !== 'function') return false;
        const authorization = await resolveSharedAuthorization(signal);
        if (!authorization || typeof authorization.epoch !== 'string' || authorization.epoch === '') return false;
        try {
          const result = await endpoint.saveWebsiteSession(sharedClientMetadata(), authorization.epoch, session, signal);
          return Boolean(result && result.ok === true && result.value === true);
        } catch {
          return false;
        }
      };
      const sharedWebsite = { load: loadSharedWebsiteSession, save: saveSharedWebsiteSession };
      if (browser !== undefined) {
        ctx.inject(['remote', 'remote.dshDeepseekChat'], scope => {
          sharedChatRemote = scope.remote;
          for (const waiter of Array.from(sharedChatWaiters)) waiter(sharedChatRemote);
          scope.effect(() => () => {
            if (sharedChatRemote === scope.remote) sharedChatRemote = null;
          }, 'deepseek-sidebar-chat: shared DeepSeek Chat remote');
        });
      }
      ctx.effect(() => {
        const style = document.createElement('style');
        style.dataset.dshPlugin = '@Starsky-Z/dsh-deepseek-sidebar-chat';
        style.textContent = CSS_TEXT;
        document.head.append(style);
        return () => style.remove();
      }, 'deepseek-sidebar-chat: styles');
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'deepseek-sidebar-chat: dictionaries');
      ctx.effect(() => ctx.sidebarRightTabs.register({
        id: TAB_ID,
        kind: TAB_KIND,
        priority: 'extension',
        keepMounted: browser !== undefined,
        title: () => t('tab.title'),
        guide: [{
          id: 'chat',
          order: 35,
          title: () => t('guide.title'),
          description: () => t('guide.description'),
          icon: GuideChatIcon,
        }],
      }), 'deepseek-sidebar-chat: tab type');
      ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
        name: 'sidebar.right.pane.tab',
        key: TAB_ID,
        locale: NS,
        inject: sessionId => ({ api: createTabApi(ctx, sessionId, browser, resolveSharedAuthorization, sharedWebsite) }),
      }, DeepSeekTab)), 'deepseek-sidebar-chat: tab body');
      ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab.title', () => ctx.slots.register({
        name: 'sidebar.right.pane.tab.title',
        key: TAB_ID,
        locale: NS,
      }, DswTitle)), 'deepseek-sidebar-chat: tab title');

      if (browser !== undefined) {
        ctx.effect(() => ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'deepseek-sidebar-chat-float',
          order: 10,
          locale: NS,
        }, DeepSeekFloatOverlay)), 'deepseek-sidebar-chat: floating overlay');
        ctx.effect(() => ctx.slots.inject('conversation.session.header.utilities', () => ctx.slots.register({
          name: 'conversation.session.header.utilities',
          id: 'deepseek-sidebar-chat-float',
          order: -3,
          locale: NS,
          inject: sessionId => ({ floatApi: createTabApi(ctx, sessionId, browser, resolveSharedAuthorization, sharedWebsite) }),
        }, DeepSeekFloatHeaderTrigger)), 'deepseek-sidebar-chat: floating trigger');
        ctx.effect(() => {
          let opened = false;
          let stop = null;
          let timer = null;
          const shouldSkip = () => {
            try { return localStorage.getItem(AUTO_OPEN_KEY) === '1'; } catch { return false; }
          };
          if (shouldSkip()) return undefined;
          const attempt = () => {
            if (opened) return;
            try {
              if (!ctx.sidebarRight.mounted.getSnapshot()) return;
              ctx.sidebarRight.openTab(TAB_KIND);
              opened = true;
              try { localStorage.setItem(AUTO_OPEN_KEY, '1'); } catch {}
              if (stop) stop();
              stop = null;
              if (timer !== null) clearTimeout(timer);
              timer = null;
            } catch {}
          };
          try {
            stop = ctx.sidebarRight.mounted.subscribe(attempt);
          } catch {}
          timer = setTimeout(attempt, 500);
          attempt();
          return () => {
            if (stop) stop();
            if (timer !== null) clearTimeout(timer);
          };
        }, 'deepseek-sidebar-chat: first open');
      }
    }

    return {
      inject: ['slots', 'locale', 'sidebarRight', 'sidebarRightTabs', 'remote', 'remote.workspaceFiles'],
      apply,
      __test: {
        parseSessionMarkdown,
        buildContextMarkdown,
        normalizeAcceptTokens,
        isSupportedUploadFile,
        extensionBadge,
        formatBytes,
        bytesToBase64,
        contextUploadFileName,
        runGuest,
        guestProbe,
        guestUploadFile,
        guestUploadBegin,
        guestUploadChunk,
        guestUploadFinish,
        guestUploadAbort,
        guestCopyLastReply,
        fetchSessionMarkdown,
        listWorkspaceFiles,
        buildWorkspaceFileTree,
        flattenWorkspaceFileTree,
        collectWorkspaceNodeFiles,
        planFolderUpload,
        MAX_FOLDER_UPLOAD_FILES,
        floatFabBox,
        floatFabStyle,
        failureText,
        dictionaries: { zh, en },
      },
    };
  },
});
