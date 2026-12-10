import { FORMATS } from '../content/formats';
import { selectionUtils } from './selectionUtils';
import type { DesignDocument, DesignElement, ImageElement } from './types';

const MAX_PAGES = 10;
const PANORAMA_PAGES = 2;
const PAGE_NODE_NAME = 'page';

type PagesResult = {
  elements: DesignElement[];
  pageCount: number;
};

type PageOperation = {
  document: DesignDocument;
  index: number;
};

const getPageCount = (document: DesignDocument) => document.pageCount ?? 1;

const getPageWidth = (document: DesignDocument) => FORMATS[document.format].width;

const getPageOf = (element: DesignElement, document: DesignDocument) => {
  const page = Math.floor((element.x + element.width / 2) / getPageWidth(document));
  return Math.max(0, Math.min(getPageCount(document) - 1, page));
};

const isPanorama = (element: DesignElement) => element.type === 'image' && Boolean(element.isPanorama);

const isOnPage = (element: DesignElement, index: number, document: DesignDocument) => {
  if (!isPanorama(element)) return getPageOf(element, document) === index;

  const width = getPageWidth(document);
  return element.x < (index + 1) * width && element.x + element.width > index * width;
};

const getPagesOf = (element: DesignElement, document: DesignDocument) => {
  const pages = Array.from({ length: getPageCount(document) }, (_, index) => index);
  return pages.filter((index) => isOnPage(element, index, document));
};

const getPageNodeName = (index: number) => `${PAGE_NODE_NAME}-${index}`;

const getNodeNames = (element: DesignElement, document: DesignDocument) => {
  return [PAGE_NODE_NAME, ...getPagesOf(element, document).map(getPageNodeName)].join(' ');
};

const shiftElements = (elements: DesignElement[], deltaX: number) => {
  if (!deltaX) return elements;
  return elements.map((element) => ({ ...element, x: element.x + deltaX }));
};

const shiftPages = (document: DesignDocument, fromIndex: number, pages: number) => {
  const deltaX = pages * getPageWidth(document);
  return document.elements.map((element) => {
    return getPageOf(element, document) >= fromIndex ? { ...element, x: element.x + deltaX } : element;
  });
};

const canAddPage = (document: DesignDocument) => getPageCount(document) < MAX_PAGES;

const insertPage = ({ document, index }: PageOperation): PagesResult => {
  return { elements: shiftPages(document, index, 1), pageCount: getPageCount(document) + 1 };
};

const duplicatePage = ({ document, index }: PageOperation, createId: () => string): PagesResult => {
  const sources = document.elements.filter((element) => getPageOf(element, document) === index);
  const copies = selectionUtils.copyElements(sources, { offset: 0, createId });
  const shifted = shiftElements(copies, getPageWidth(document));
  return { elements: [...shiftPages(document, index + 1, 1), ...shifted], pageCount: getPageCount(document) + 1 };
};

const removePage = ({ document, index }: PageOperation): PagesResult => {
  const kept = document.elements.filter((element) => getPageOf(element, document) !== index);
  const elements = shiftPages({ ...document, elements: kept }, index + 1, -1);
  return { elements, pageCount: Math.max(1, getPageCount(document) - 1) };
};

const swapPages = ({ document, index }: PageOperation, toIndex: number): PagesResult => {
  const deltaX = (toIndex - index) * getPageWidth(document);
  const elements = document.elements.map((element) => {
    const page = getPageOf(element, document);
    if (page === index) return { ...element, x: element.x + deltaX };
    if (page === toIndex) return { ...element, x: element.x - deltaX };
    return element;
  });
  return { elements, pageCount: getPageCount(document) };
};

const getPanoramaStart = (document: DesignDocument, index: number) => {
  return Math.max(0, Math.min(index, getPageCount(document) - PANORAMA_PAGES));
};

const getPanoramaPatch = (document: DesignDocument, index: number): Partial<ImageElement> => {
  const { width, height } = FORMATS[document.format];
  return {
    x: getPanoramaStart(document, index) * width,
    y: 0,
    width: width * PANORAMA_PAGES,
    height,
    rotation: 0,
    fit: 'cover',
    focusX: undefined,
    focusY: 50,
    zoom: undefined,
    isPanorama: true,
  };
};

const getClip = (element: DesignElement, document: DesignDocument) => {
  if (getPageCount(document) < 2 || isPanorama(element)) return {};

  const { width, height } = FORMATS[document.format];
  return { clipX: getPageOf(element, document) * width, clipY: 0, clipWidth: width, clipHeight: height };
};

const pageUtils = {
  getPageCount,
  getPageWidth,
  getPageOf,
  isOnPage,
  getPageNodeName,
  getNodeNames,
  shiftElements,
  canAddPage,
  insertPage,
  duplicatePage,
  removePage,
  swapPages,
  getPanoramaPatch,
  getClip,
};

export { pageUtils, PAGE_NODE_NAME, type PagesResult };
