# Catalogue Export for Sourcewiz

A desktop Chrome extension by Dot Workspace for exporting products from your own authorized Sourcewiz catalogue. Track the current product, pause between records, and download Excel workbooks with separate image URL columns.

[Download the extension ZIP](https://github.com/Luckykumawat/catalogue-export/releases/latest/download/catalogue-export.zip) · [Dot Workspace](https://dotworkspace.vercel.app/products/catalogue-export) · [Privacy](PRIVACY.md)

<img src="preview.png" width="600" alt="Illustrated export panel using example data, showing live progress, saved position and Excel controls">

## Install in desktop Chrome

1. Download the release ZIP and extract it into a folder you will keep. Review the code before loading it.
2. Open `chrome://extensions`, enable Developer mode, and choose **Load unpacked**. Select the folder containing `manifest.json`. A source checkout uses the `extension` subfolder.
3. Sign in to [Sourcewiz](https://app.sourcewiz.com/master-catalogue) with your own account. Open All Products or Manage Products and click the extension in Chrome's Extensions menu.

## Run an export

- **Start export** begins on page 1 with your catalogue filters. **Choose page** starts a different range. Keep the tab open and computer awake.
- **Pause** and **Resume** preserve completed records on this device. If the tab closes, open the extension again and select Resume. An interrupted record can be retried. Saved DBIDs are skipped, including records marked for review.
- **Check gaps** walks the current list from page 1 and fills missing records. Use it after a change in product order or count. It does not refresh existing records.
- **Range .xlsx** includes processed products in this range. **All saved .xlsx** includes every saved product. Snapshots may overlap. Use the most recent full workbook instead of appending files.
- **Review JSON** includes extra tab text and diagnostic flags. Treat exports as confidential. **Reset** clears local tracking and saved rows. Back up first and reset before switching accounts. Use a separate Chrome profile per account.

## Limits

One row per main product. Variants and costing details are text where available. Field labels depend on the English Sourcewiz layout. Check a sample before a large export. Image URLs can require authentication or expire. The extension removes known resizing parameters for supported image hosts. Resolution and availability depend on the source. This workbook is for analysis, not bulk re-import. Large catalogues may reach Chrome's storage limits.

This independent tool is unaffiliated with Sourcewiz. Use only with authorization and in accordance with applicable terms. No external scripts or build tools are required. Report issues without sharing private catalogue data.
