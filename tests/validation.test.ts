import { validatePersonnummer } from "../src/core/services/validation.service";

describe("validatePersonnummer — valid numbers", () => {
  test("811228-9874 (10 digits with separator)", () => {
    const result = validatePersonnummer("811228-9874");
    expect(result.valid).toBe(true);
    expect(result.normalizedPnr).toBe("198112289874");
    expect(result.error).toBeUndefined();
  });

  test("670919-9530 (10 digits with separator)", () => {
    const result = validatePersonnummer("670919-9530");
    expect(result.valid).toBe(true);
    expect(result.normalizedPnr).toBe("196709199530");
    expect(result.error).toBeUndefined();
  });

  test("8112289874 (10 digits without separator)", () => {
    const result = validatePersonnummer("8112289874");
    expect(result.valid).toBe(true);
    expect(result.normalizedPnr).toBe("198112289874");
    expect(result.error).toBeUndefined();
  });

  test("6709199530 (10 digits without separator)", () => {
    const result = validatePersonnummer("6709199530");
    expect(result.valid).toBe(true);
    expect(result.normalizedPnr).toBe("196709199530");
    expect(result.error).toBeUndefined();
  });

  test("198112289874 (12 digits)", () => {
    const result = validatePersonnummer("198112289874");
    expect(result.valid).toBe(true);
    expect(result.normalizedPnr).toBe("198112289874");
    expect(result.error).toBeUndefined();
  });

  test("196709199530 (12 digits)", () => {
    const result = validatePersonnummer("196709199530");
    expect(result.valid).toBe(true);
    expect(result.normalizedPnr).toBe("196709199530");
    expect(result.error).toBeUndefined();
  });

  test("195704133106 (SPAR test number, 12 digits)", () => {
    const result = validatePersonnummer("195704133106");
    expect(result.valid).toBe(true);
    expect(result.normalizedPnr).toBe("195704133106");
  });

  test("195704133106 via 10-digit form 570413-3106 (SPAR test number)", () => {
    const result = validatePersonnummer("570413-3106");
    expect(result.valid).toBe(true);
    expect(result.normalizedPnr).toBe("195704133106");
  });
});

describe("validatePersonnummer — century resolution", () => {
  test("20s birth year resolves to 2000s for someone born in 2001", () => {
    const result = validatePersonnummer("010101-0106");
    expect(result.valid).toBe(true);
    expect(result.normalizedPnr?.startsWith("2001")).toBe(true);
  });

  test("+ separator forces 1900s (100+ year old person)", () => {
    const result = validatePersonnummer("811228+9874");
    expect(result.valid).toBe(true);
    expect(result.normalizedPnr?.startsWith("1881")).toBe(true);
  });
});

describe("validatePersonnummer — invalid format", () => {
  test("empty string returns format error", () => {
    const result = validatePersonnummer("");
    expect(result.valid).toBe(false);
    expect(result.normalizedPnr).toBeNull();
    expect(result.error).toMatch(/invalid format/i);
  });

  test("too short (9 digits)", () => {
    const result = validatePersonnummer("811228987");
    expect(result.valid).toBe(false);
    expect(result.normalizedPnr).toBeNull();
  });

  test("too long (13 digits)", () => {
    const result = validatePersonnummer("1981122898741");
    expect(result.valid).toBe(false);
    expect(result.normalizedPnr).toBeNull();
  });

  test("letters in number", () => {
    const result = validatePersonnummer("8112AB-9874");
    expect(result.valid).toBe(false);
    expect(result.normalizedPnr).toBeNull();
  });
});

describe("validatePersonnummer — invalid checksum", () => {
  test("811228-9875 (last digit changed)", () => {
    const result = validatePersonnummer("811228-9875");
    expect(result.valid).toBe(false);
    expect(result.normalizedPnr).toBeNull();
    expect(result.error).toMatch(/invalid checksum/i);
  });

  test("670919-9531 (last digit changed)", () => {
    const result = validatePersonnummer("670919-9531");
    expect(result.valid).toBe(false);
    expect(result.normalizedPnr).toBeNull();
    expect(result.error).toMatch(/invalid checksum/i);
  });

  test("198112289875 (12-digit with wrong checksum)", () => {
    const result = validatePersonnummer("198112289875");
    expect(result.valid).toBe(false);
    expect(result.normalizedPnr).toBeNull();
    expect(result.error).toMatch(/invalid checksum/i);
  });
});

describe("validatePersonnummer — normalization", () => {
  test("all valid formats produce the same normalizedPnr", () => {
    const formats = ["811228-9874", "8112289874", "198112289874"];
    const results = formats.map((f) => validatePersonnummer(f));
    const pnrs = results.map((r) => r.normalizedPnr);
    expect(new Set(pnrs).size).toBe(1);
    expect(pnrs[0]).toBe("198112289874");
  });
});
