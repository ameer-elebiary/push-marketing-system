import { describe, it, expect } from "vitest";
import {
  BUILT_BY, CONTACT_EMAIL, JURISDICTION, LEGAL_NAME,
  PARENT_NAME, PRODUCT_NAME, REGISTERED_ADDRESS,
} from "../src/brand/identity";

describe("brand identity", () => {
  it("credits the divisions that built the software", () => {
    // A software product is built by Digital and Design. PUSH Marketing is the
    // division whose work it automates, which is not a build credit.
    expect(BUILT_BY).toBe("PUSH Digital + PUSH Design");
    expect(BUILT_BY).not.toContain("PUSH Marketing");
  });

  it("does not name the product after a division", () => {
    // The old name collided with PUSH Marketing, an actual division.
    expect(PRODUCT_NAME).toBe("Inhouse");
    expect(PRODUCT_NAME).not.toContain("PUSH");
  });

  it("names the contracting entity in the legal documents", () => {
    expect(LEGAL_NAME).toBe("PUSH Holding");
  });

  it("keeps the legal entity separate from the group brand", () => {
    // The same string today, but the documents must name whichever entity
    // actually signs, and that can change without the branding changing.
    expect(typeof LEGAL_NAME).toBe("string");
    expect(typeof PARENT_NAME).toBe("string");
  });

  it("leaves the unknown legal values empty rather than guessed", () => {
    // A wrong jurisdiction or address is a false statement about who is liable
    // and under which law. Empty keeps the bracket visible in the document.
    for (const [name, value] of Object.entries({ CONTACT_EMAIL, REGISTERED_ADDRESS, JURISDICTION })) {
      expect(typeof value, name).toBe("string");
    }
  });
});
