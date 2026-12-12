const POINTS_PER_PIXEL = 0.75;
const FIRST_PAGE_OBJECT = 3;
const OBJECTS_PER_PAGE = 3;
const XREF_OFFSET_LENGTH = 10;

type PdfPage = {
  jpeg: Uint8Array<ArrayBuffer>;
  width: number;
  height: number;
  pixelRatio: number;
};

type PdfWriter = {
  parts: Uint8Array<ArrayBuffer>[];
  offsets: number[];
  length: number;
};

const encoder = new TextEncoder();

const write = (writer: PdfWriter, part: string | Uint8Array<ArrayBuffer>) => {
  const bytes = typeof part === 'string' ? encoder.encode(part) : part;
  writer.parts.push(bytes);
  writer.length += bytes.length;
};

const startObject = (writer: PdfWriter, number: number) => {
  writer.offsets[number] = writer.length;
  write(writer, `${number} 0 obj\n`);
};

const writeObject = (writer: PdfWriter, number: number, body: string) => {
  startObject(writer, number);
  write(writer, `${body}\nendobj\n`);
};

const writeStream = (writer: PdfWriter, number: number, dictionary: string, data: Uint8Array<ArrayBuffer>) => {
  startObject(writer, number);
  write(writer, `<<${dictionary}/Length ${data.length}>>\nstream\n`);
  write(writer, data);
  write(writer, '\nendstream\nendobj\n');
};

const writePage = (writer: PdfWriter, page: PdfPage, index: number) => {
  const pageNumber = FIRST_PAGE_OBJECT + index * OBJECTS_PER_PAGE;
  const width = (page.width / page.pixelRatio) * POINTS_PER_PIXEL;
  const height = (page.height / page.pixelRatio) * POINTS_PER_PIXEL;
  const content = encoder.encode(`q ${width} 0 0 ${height} 0 0 cm /Im0 Do Q`);
  const image = `/Type/XObject/Subtype/Image/Width ${page.width}/Height ${page.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode`;
  const resources = `/Resources<</XObject<</Im0 ${pageNumber + 2} 0 R>>>>`;
  writeObject(
    writer,
    pageNumber,
    `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${width} ${height}]${resources}/Contents ${pageNumber + 1} 0 R>>`,
  );
  writeStream(writer, pageNumber + 1, '', content);
  writeStream(writer, pageNumber + 2, image, page.jpeg);
};

const writeXref = (writer: PdfWriter, objectCount: number) => {
  const xrefOffset = writer.length;
  const entries = writer.offsets
    .slice(1)
    .map((offset) => `${String(offset).padStart(XREF_OFFSET_LENGTH, '0')} 00000 n \n`)
    .join('');
  write(writer, `xref\n0 ${objectCount}\n0000000000 65535 f \n${entries}`);
  write(writer, `trailer\n<</Size ${objectCount}/Root 1 0 R>>\nstartxref\n${xrefOffset}\n%%EOF\n`);
};

const createPdf = (pages: PdfPage[]) => {
  const writer: PdfWriter = { parts: [], offsets: [], length: 0 };
  const kids = pages.map((_, index) => `${FIRST_PAGE_OBJECT + index * OBJECTS_PER_PAGE} 0 R`).join(' ');
  write(writer, '%PDF-1.4\n');
  writeObject(writer, 1, '<</Type/Catalog/Pages 2 0 R>>');
  writeObject(writer, 2, `<</Type/Pages/Kids[${kids}]/Count ${pages.length}>>`);
  pages.forEach((page, index) => writePage(writer, page, index));
  writeXref(writer, FIRST_PAGE_OBJECT + pages.length * OBJECTS_PER_PAGE);
  return new Blob(writer.parts, { type: 'application/pdf' });
};

const pdfUtils = {
  createPdf,
};

export { pdfUtils, type PdfPage };
