# 06 — Platform Adapters

Platform adapters handle the last-mile formatting for each publishing destination.

## Supported Formats

| Format | Flag | What It Does |
|--------|------|-------------|
| Markdown | `--output markdown` | Standard markdown (default) |
| DOCX | `--output docx` | Word document (needs `--output-file`) |
| HTML | `--output html` | Semantic HTML with paragraphs, headers |
| Plain text | `--output txt` | Stripped formatting |

## Platform-Specific Formatting

LinkedIn, Reddit, Instagram, and other platforms have their own conventions that the adapter handles automatically based on `--type`:

- **LinkedIn:** Aggressive line breaks, no hashtag spam
- **Reddit:** Reddit markdown, TL;DR convention
- **Instagram:** Caption + hashtag block at end
- **Twitter:** 280 character enforcement, thread support

## Word Document Export

Writes a .docx file with heading styles (H1-H3), bullet lists, bold and italic.

Usage: `ghost write --type whitepaper --topic "..." --output docx --output-file report.docx`
