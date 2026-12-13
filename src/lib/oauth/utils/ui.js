/**
 * UI Helper Functions
 */

export function success(message) {
  console.log(`\n✓ ${message}\n`);
}

export function error(message) {
  console.log(`\n✗ ${message}\n`);
}

export function info(message) {
  console.log(`\n${message}\n`);
}

export function warn(message) {
  console.log(`\n⚠ ${message}\n`);
}

export function gray(message) {
  console.log(message);
}

export function spinner(text) {
  return {
    text,
    start(nextText) {
      if (nextText !== undefined) {
        this.text = nextText;
      }
      if (this.text) {
        console.log(this.text);
      }
      return this;
    },
    succeed(message) {
      console.log(`✓ ${message ?? this.text}`);
      return this;
    },
    fail(message) {
      console.log(`✗ ${message ?? this.text}`);
      return this;
    },
    warn(message) {
      console.log(`⚠ ${message ?? this.text}`);
      return this;
    },
    info(message) {
      console.log(message ?? this.text);
      return this;
    },
    stop() {
      return this;
    },
  };
}

export function printSection(title) {
  console.log(`\n${title}\n`);
}

export function printKeyValue(key, value, isSuccess = false) {
  void isSuccess;
  console.log(`  ${key}: ${value}`);
}

export function printList(items, isSuccess = false) {
  const symbol = isSuccess ? "✓" : "✗";
  items.forEach((item) => {
    console.log(`  ${symbol} ${item}`);
  });
}

