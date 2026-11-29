const TOKEN = /(\*[^*\n]+\*|~[^~\n]+~)/g;

type Segment = {
  kind: 'plain' | 'accent' | 'mute';
  text: string;
};

const isWrapped = (part: string, mark: string) => {
  return part.length > 2 && part.startsWith(mark) && part.endsWith(mark);
};

const parseLine = (line: string): Segment[] => {
  return line
    .split(TOKEN)
    .filter(Boolean)
    .map((part) => {
      if (isWrapped(part, '*')) return { kind: 'accent', text: part.slice(1, -1) };
      if (isWrapped(part, '~')) return { kind: 'mute', text: part.slice(1, -1) };
      return { kind: 'plain', text: part };
    });
};

const parse = (text: string) => {
  return text.split('\n').map(parseLine);
};

const richTextUtils = {
  parse,
};

export { richTextUtils, type Segment };
