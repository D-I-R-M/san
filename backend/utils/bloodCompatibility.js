const COMPATIBILITY = {
  "O-": ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
  "O+": ["O+", "A+", "B+", "AB+"],
  "A-": ["A+", "A-", "AB+", "AB-"],
  "A+": ["A+", "AB+"],
  "B-": ["B+", "B-", "AB+", "AB-"],
  "B+": ["B+", "AB+"],
  "AB-": ["AB+", "AB-"],
  "AB+": ["AB+"],
};

const isCompatible = (donorGroup, recipientGroup) => {
  if (!donorGroup || !recipientGroup) return false;
  const d = COMPATIBILITY[donorGroup.trim().toUpperCase()];
  if (!d) return false;
  return d.includes(recipientGroup.trim().toUpperCase());
};

module.exports = { isCompatible, COMPATIBILITY };