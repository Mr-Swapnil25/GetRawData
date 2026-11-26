// Withdrawing consent removes the study identifier in the same write.
const key = "grd-study-choice-v1";
const ninetyDays = 90 * 24 * 60 * 60 * 1000;
let memory;
let deviceStorage = true;
function read() {
  if (deviceStorage) {
    try {
      const raw = localStorage.getItem(key);
      memory = raw ? JSON.parse(raw) : undefined;
    } catch {
      deviceStorage = false;
    }
  }
  if (
    memory &&
    (typeof memory.allowed !== "boolean" ||
      !Number.isFinite(memory.until) ||
      memory.until <= Date.now())
  ) {
    memory = undefined;
    try {
      localStorage.removeItem(key);
    } catch {}
  }
  return memory;
}
function write(value) {
  memory = value;
  if (deviceStorage) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      deviceStorage = false;
      try {
        localStorage.removeItem(key);
      } catch {}
    }
  }
}
export function currentChoice() {
  return read()?.allowed;
}
export function setChoice(allowed) {
  write({ allowed, until: Date.now() + ninetyDays });
}
export function savedStudy() {
  const choice = read();
  return choice?.allowed === true ? choice.study : undefined;
}
export function rememberStudy(id) {
  const choice = read();
  if (choice?.allowed === true) write({ ...choice, study: id });
}
