// Standard Medical Red Blood Cell Compatibility Matrix
export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export const COMPATIBILITY_MAP = {
  "O-": {
    canGiveTo: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"], // Universal Red Blood Cell Donor
    canReceiveFrom: ["O-"],
    description: "Universal Red Cell Donor. Can donate red cells to anybody, but can only receive O-.",
  },
  "O+": {
    canGiveTo: ["O+", "A+", "B+", "AB+"],
    canReceiveFrom: ["O+", "O-"],
    description: "Most common blood group. Essential for trauma and emergency surgery transfusions.",
  },
  "A-": {
    canGiveTo: ["A+", "A-", "AB+", "AB-"],
    canReceiveFrom: ["A-", "O-"],
    description: "Can donate to A and AB patients of both positive and negative Rh factors.",
  },
  "A+": {
    canGiveTo: ["A+", "AB+"],
    canReceiveFrom: ["A+", "A-", "O+", "O-"],
    description: "High demand group. Can receive blood from both A and O types.",
  },
  "B-": {
    canGiveTo: ["B+", "B-", "AB+", "AB-"],
    canReceiveFrom: ["B-", "O-"],
    description: "Relatively rare type. Essential for pediatric and chronic transfusion care.",
  },
  "B+": {
    canGiveTo: ["B+", "AB+"],
    canReceiveFrom: ["B+", "B-", "O+", "O-"],
    description: "Can receive blood from B and O groups.",
  },
  "AB-": {
    canGiveTo: ["AB+", "AB-"],
    canReceiveFrom: ["AB-", "A-", "B-", "O-"],
    description: "Rarest regular blood type. Universal plasma donor.",
  },
  "AB+": {
    canGiveTo: ["AB+"],
    canReceiveFrom: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"], // Universal Recipient
    description: "Universal Red Cell Recipient. Can safely receive red blood cells from any blood group.",
  },
};

// Check if donor blood group is compatible with recipient blood group
export const isCompatible = (donorGroup, recipientGroup) => {
  if (!donorGroup || !recipientGroup) return false;
  const d = COMPATIBILITY_MAP[donorGroup.trim().toUpperCase()];
  if (!d) return false;
  return d.canGiveTo.includes(recipientGroup.trim().toUpperCase());
};
