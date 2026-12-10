const LOCAL_HEADER_SIGNATURE = 0x04034b50;
const CENTRAL_HEADER_SIGNATURE = 0x02014b50;
const END_SIGNATURE = 0x06054b50;
const LOCAL_HEADER_SIZE = 30;
const CENTRAL_HEADER_SIZE = 46;
const END_SIZE = 22;
const ZIP_VERSION = 20;
const UTF8_FLAG = 0x0800;
const CRC_POLYNOMIAL = 0xedb88320;
const DOS_YEAR_START = 1980;
const CENTRAL_OFFSET_SHIFT = 14;

type ZipEntry = {
  name: Uint8Array<ArrayBuffer>;
  data: Uint8Array<ArrayBuffer>;
  crc: number;
  offset: number;
};

const createCrcTable = () => {
  return Array.from({ length: 256 }, (_, index) => {
    let value = index;
    for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? CRC_POLYNOMIAL ^ (value >>> 1) : value >>> 1;
    return value >>> 0;
  });
};

const CRC_TABLE = createCrcTable();

const getCrc32 = (data: Uint8Array) => {
  let crc = 0xffffffff;
  for (const byte of data) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
};

const getDosDateTime = (date: Date) => {
  const time = (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2);
  const day = ((date.getFullYear() - DOS_YEAR_START) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  return { time, day };
};

const writeHeader = (view: DataView, entry: ZipEntry, isCentral: boolean) => {
  const { time, day } = getDosDateTime(new Date());
  const fields = isCentral
    ? [CENTRAL_HEADER_SIGNATURE, ZIP_VERSION, ZIP_VERSION, UTF8_FLAG, 0, time, day]
    : [LOCAL_HEADER_SIGNATURE, ZIP_VERSION, UTF8_FLAG, 0, time, day];
  const sizes = [entry.crc, entry.data.length, entry.data.length];
  let position = 0;
  fields.forEach((value, index) => {
    if (index === 0) view.setUint32(position, value, true);
    else view.setUint16(position, value, true);
    position += index === 0 ? 4 : 2;
  });
  sizes.forEach((value) => {
    view.setUint32(position, value, true);
    position += 4;
  });
  view.setUint16(position, entry.name.length, true);
  if (isCentral) view.setUint32(position + CENTRAL_OFFSET_SHIFT, entry.offset, true);
};

const createLocalPart = (entry: ZipEntry) => {
  const header = new Uint8Array(LOCAL_HEADER_SIZE);
  writeHeader(new DataView(header.buffer), entry, false);
  return [header, entry.name, entry.data];
};

const createCentralPart = (entry: ZipEntry) => {
  const header = new Uint8Array(CENTRAL_HEADER_SIZE);
  writeHeader(new DataView(header.buffer), entry, true);
  return [header, entry.name];
};

const createEnd = (entries: ZipEntry[], centralSize: number, centralOffset: number) => {
  const end = new Uint8Array(END_SIZE);
  const view = new DataView(end.buffer);
  view.setUint32(0, END_SIGNATURE, true);
  view.setUint16(8, entries.length, true);
  view.setUint16(10, entries.length, true);
  view.setUint32(12, centralSize, true);
  view.setUint32(16, centralOffset, true);
  return end;
};

const createZip = async (files: File[]) => {
  const encoder = new TextEncoder();
  const entries: ZipEntry[] = [];
  let offset = 0;
  for (const file of files) {
    const data = new Uint8Array(await file.arrayBuffer());
    const name = encoder.encode(file.name);
    entries.push({ name, data, crc: getCrc32(data), offset });
    offset += LOCAL_HEADER_SIZE + name.length + data.length;
  }

  const central = entries.flatMap(createCentralPart);
  const centralSize = central.reduce((total, part) => total + part.length, 0);
  const parts = [...entries.flatMap(createLocalPart), ...central, createEnd(entries, centralSize, offset)];
  return new Blob(parts, { type: 'application/zip' });
};

const zipUtils = {
  createZip,
};

export { zipUtils };
