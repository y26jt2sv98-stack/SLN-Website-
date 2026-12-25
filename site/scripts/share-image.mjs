import sharp from 'sharp';
const root = process.argv[2], out = process.argv[3];
const W = 1200, H = 630;
const font = root + '/node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2';
const photo = await sharp(root + '/src/assets/photos/crowd-day-2800.webp').resize(W, H, { fit: 'cover', position: 'centre' }).toBuffer();
const shade = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0b10" stop-opacity=".50"/><stop offset="1" stop-color="#0b0b10" stop-opacity=".74"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`);
const logo = await sharp(root + '/public/brand/sln-logo-white.png').resize({ width: 300 }).toBuffer();
const title = await sharp({ text: { text: '<span foreground="white" font_weight="900">A generation\nof change.</span>', font: 'Inter Variable 28', fontfile: font, rgba: true, dpi: 300, spacing: 2 } }).png().toBuffer();
const tm = await sharp(title).metadata();
const url = await sharp({ text: { text: '<span foreground="white" font_weight="500">studentleadershipnetwork.co.uk</span>', font: 'Inter Variable 9', fontfile: font, rgba: true, dpi: 300 } }).png().toBuffer();
console.log('title', tm.width, tm.height);
await sharp(photo).composite([
  { input: shade },
  { input: logo, left: 80, top: 64 },
  { input: title, left: 80, top: H - 96 - tm.height - 50 },
  { input: url, left: 82, top: H - 96 },
]).jpeg({ quality: 86, mozjpeg: true }).toFile(out);
