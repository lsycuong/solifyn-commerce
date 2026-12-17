/**
 * Simple deep merge for configuration objects.
 * If a key exists in target, keep it.
 * If not, take it from source (defaults).
 * For arrays, we usually replace them to avoid mixing default and custom items.
 */
export function deepMerge(target: any, source: any): any {
  if (!source) return target;
  if (!target) return source;

  const output = { ...target };

  if (isObject(target) && isObject(source)) {
    Object.keys(source).forEach((key) => {
      if (isObject(source[key])) {
        if (!(key in target)) {
          Object.assign(output, { [key]: source[key] });
        } else {
          output[key] = deepMerge(target[key], source[key]);
        }
      } else {
        if (!(key in target)) {
          Object.assign(output, { [key]: source[key] });
        }
      }
    });
  }
  return output;
}

function isObject(item: any) {
  return item && typeof item === 'object' && !Array.isArray(item);
}
