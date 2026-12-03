type ClassName = string | false | null | undefined;

const join = (...classNames: ClassName[]) => classNames.filter(Boolean).join(' ');

const classNameUtils = {
  join,
};

export { classNameUtils };
