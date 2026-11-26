// Solve the two arm segments from a fixed shoulder and the grip on the handle.
export function pressingPose(progress) {
  const wristX = 279 + 150 * progress;
  const wristY = 237 + 32 * progress;
  const dx = wristX - 254;
  const dy = wristY - 169;
  const reach = Math.hypot(dx, dy);
  const upperLength = 99, lowerLength = 110;
  const along = (upperLength ** 2 - lowerLength ** 2 + reach ** 2) / (2 * reach);
  const bend = Math.sqrt(Math.max(0, upperLength ** 2 - along ** 2));
  const elbowX = 254 + (along * dx - bend * dy) / reach;
  const elbowY = 169 + (along * dy + bend * dx) / reach;
  const angle = (y, x) => Math.atan2(y, x) * 180 / Math.PI;
  return {
    upper: `translate(254 169) rotate(${angle(elbowY - 169, elbowX - 254)})`,
    lower: `translate(${elbowX} ${elbowY}) rotate(${angle(wristY - elbowY, wristX - elbowX)})`,
    grip: `translate(${wristX} ${wristY})`,
  };
}