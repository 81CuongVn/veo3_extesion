const JavaScriptObfuscator = require('javascript-obfuscator');
const fs = require('fs');
const path = require('path');

// Danh sách file cần obfuscate cực mạnh
const filesToObfuscate = [
    'background.js',
    'content_new.js',
    'popup.js',
    'modules/constants.js',
    'modules/state.js',
    'modules/selectors.js',
    'modules/dom-helpers.js',
    'modules/prompt-matching.js',
    'modules/video-detection.js',
    'modules/download.js',
    'modules/automation.js',
    'modules/pipeline.js',
    'modules/license.js',
];

// Cấu hình obfuscation CỰC MẠNH - chống crack tối đa
const maxObfuscationConfig = {
    // === STRING ENCRYPTION - RC4 (mạnh nhất) ===
    stringArray: true,
    stringArrayEncoding: ['rc4'],        // RC4 encryption - mạnh nhất
    stringArrayThreshold: 1,             // 100% strings encrypted
    stringArrayRotate: true,
    stringArrayShuffle: true,
    stringArrayWrappersCount: 5,          // 5 lớp wrapper
    stringArrayWrappersChainedCalls: true,
    stringArrayWrappersParametersMaxCount: 5,
    stringArrayWrappersType: 'function',  // function wrappers
    stringArrayIndexesType: ['hexadecimal-number', 'hexadecimal-numeric-string'],
    stringArrayIndexShift: true,
    stringArrayCallsTransform: true,
    stringArrayCallsTransformThreshold: 1,
    splitStrings: true,                   // Chia nhỏ strings
    splitStringsChunkLength: 3,           // Mỗi chunk 3 ký tự

    // === CONTROL FLOW PROTECTION ===
    controlFlowFlattening: true,
    controlFlowFlatteningThreshold: 1,    // 100% functions

    // === DEAD CODE INJECTION ===
    deadCodeInjection: true,
    deadCodeInjectionThreshold: 0.5,      // 50% dead code

    // === ANTI-DEBUG & ANTI-TAMPER ===
    selfDefending: true,                  // Code tự bảo vệ khi bị format
    debugProtection: false,               // Tắt vì gây lag Chrome extension
    debugProtectionInterval: 0,
    disableConsoleOutput: false,           // Giữ console cho debug

    // === IDENTIFIER OBFUSCATION ===
    identifierNamesGenerator: 'hexadecimal',
    identifiersPrefix: '_0x',
    renameGlobals: false,                 // Không đổi tên globals (Chrome API)
    renameProperties: false,              // Không đổi tên properties

    // === NUMBER OBFUSCATION ===
    numbersToExpressions: true,           // Chuyển số thành biểu thức

    // === TRANSFORM ===
    transformObjectKeys: true,            // Obfuscate object keys
    unicodeEscapeSequence: true,          // Unicode escape

    // === COMPACT ===
    compact: true,                        // Minified output
    simplify: true,

    // === DOMAIN LOCK (tùy chọn) ===
    // domainLock: ['labs.google'],
    // domainLockRedirectUrl: 'about:blank',

    // === RESERVED ===
    reservedNames: [
        'chrome',
        'browser',
        'window',
        'document',
        'navigator',
        'console',
        'Promise',
        'fetch',
        'setTimeout',
        'setInterval',
        'clearTimeout',
        'clearInterval',
        'JSON',
        'Math',
        'Object',
        'Array',
        'String',
        'Number',
        'Date',
        'Map',
        'Set',
        'Uint8Array',
        'FileReader',
        'Blob',
        'URL',
        'URLSearchParams',
        'FormData',
        'Headers',
        'Request',
        'Response',
        'Event',
        'CustomEvent',
        'MutationObserver',
        'IntersectionObserver',
        'ResizeObserver',
        'XMLHttpRequest',
        'WebSocket',
        'Worker',
        'XLSX',
        'Infinity',
        'NaN',
        'undefined',
        'null',
        'crypto',
    ],
    reservedStrings: [
        'chrome\\.',
        'runtime',
        'storage',
        'tabs',
        'downloads',
        'notifications',
        'windows',
        'browsingData',
        'debugger',
        'action',
    ],

    target: 'browser',
    seed: Math.floor(Math.random() * 999999999),  // Random seed mỗi lần build
};

// Backup thư mục gốc
const backupDir = path.join(__dirname, '..', 'veo3_backup_before_max_obfuscation');
if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
    console.log(`📁 Created backup directory: ${backupDir}`);
}

let successCount = 0;
let errorCount = 0;

for (const file of filesToObfuscate) {
    const filePath = path.join(__dirname, file);

    if (!fs.existsSync(filePath)) {
        console.log(`⏩ Skipped (not found): ${file}`);
        continue;
    }

    try {
        const originalCode = fs.readFileSync(filePath, 'utf-8');
        const originalSize = Buffer.byteLength(originalCode, 'utf-8');

        // Backup file gốc
        const backupPath = path.join(backupDir, file);
        const backupFileDir = path.dirname(backupPath);
        if (!fs.existsSync(backupFileDir)) {
            fs.mkdirSync(backupFileDir, { recursive: true });
        }
        fs.writeFileSync(backupPath, originalCode);

        console.log(`🔒 Obfuscating: ${file} (${(originalSize / 1024).toFixed(1)} KB)...`);

        // Obfuscate với cấu hình cực mạnh
        const obfuscationResult = JavaScriptObfuscator.obfuscate(originalCode, {
            ...maxObfuscationConfig,
            identifiersPrefix: '_0x' + file.replace(/[^a-zA-Z0-9]/g, '').substring(0, 4),
        });

        const obfuscatedCode = obfuscationResult.getObfuscatedCode();
        const newSize = Buffer.byteLength(obfuscatedCode, 'utf-8');

        // Ghi file đã obfuscate
        fs.writeFileSync(filePath, obfuscatedCode);

        const ratio = ((newSize / originalSize) * 100).toFixed(0);
        console.log(`  ✅ Done: ${(newSize / 1024).toFixed(1)} KB (${ratio}% of original)`);
        successCount++;

    } catch (error) {
        console.error(`  ❌ Error: ${file}: ${error.message}`);
        errorCount++;
    }
}

console.log(`\n${'='.repeat(50)}`);
console.log(`🔐 Obfuscation complete!`);
console.log(`  ✅ Success: ${successCount} files`);
console.log(`  ❌ Errors: ${errorCount} files`);
console.log(`  📁 Backup saved to: ${backupDir}`);
console.log(`\n🛡️ Security layers applied:`);
console.log(`  • RC4 String Encryption (strongest)`);
console.log(`  • 5-layer String Array Wrappers`);
console.log(`  • Control Flow Flattening (100%)`);
console.log(`  • Dead Code Injection (50%)`);
console.log(`  • Self-Defending (anti-beautify)`);
console.log(`  • String Splitting (chunk=3)`);
console.log(`  • Numbers to Expressions`);
console.log(`  • Unicode Escape Sequences`);
console.log(`  • Object Keys Transform`);
console.log(`  • Hexadecimal Identifiers`);
console.log(`${'='.repeat(50)}`);
