const getDay = (date: string) => {
  return date.match(/\d{1,2}/)?.[0] ?? null;
};

const eventUtils = {
  getDay,
};

export { eventUtils };
