/* eslint-disable */
export function min(values, valueof) {
  let result;
  if (valueof === undefined) {
    for (const value of values) {
      if (
        value != null &&
        (result > value || (result === undefined && value >= value))
      ) {
        result = value;
      }
    }
  } else {
    let index = -1;
    for (let value of values) {
      value = valueof(value, ++index, values);
      if (
        value != null &&
        (result > value || (result === undefined && value >= value))
      ) {
        result = value;
      }
    }
  }
  return result;
}

export function max(values, valueof) {
  let result;
  if (valueof === undefined) {
    for (const value of values) {
      if (
        value != null &&
        (result < value || (result === undefined && value >= value))
      ) {
        result = value;
      }
    }
  } else {
    let index = -1;
    for (let value of values) {
      value = valueof(value, ++index, values);
      if (
        value != null &&
        (result < value || (result === undefined && value >= value))
      ) {
        result = value;
      }
    }
  }
  return result;
}

export function sum(values, valueof) {
  let result = 0;
  if (valueof === undefined) {
    for (let value of values) {
      if ((value = +value)) result += value;
    }
  } else {
    let index = -1;
    for (let value of values) {
      if ((value = +valueof(value, ++index, values))) result += value;
    }
  }
  return result;
}
