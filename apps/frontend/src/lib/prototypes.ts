String.prototype.slugify = function (this: string, replaceBy: string = '-') {
  return this.trim()
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, replaceBy);
};

export {};
