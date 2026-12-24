import { describe, expect, it } from "vitest";
import { detectImageType } from "@/lib/image-type";
import { JPEG_BYTES, PNG_BYTES, WEBP_BYTES } from "../../test/factories";

describe("detectImageType", () => {
  it("whenDetect_givenJpeg_thenJpeg", () => {
    expect(detectImageType(new Uint8Array(JPEG_BYTES))).toEqual({ contentType: "image/jpeg", extension: "jpg" });
  });

  it("whenDetect_givenPng_thenPng", () => {
    expect(detectImageType(new Uint8Array(PNG_BYTES))).toEqual({ contentType: "image/png", extension: "png" });
  });

  it("whenDetect_givenWebp_thenWebp", () => {
    expect(detectImageType(new Uint8Array(WEBP_BYTES))).toEqual({ contentType: "image/webp", extension: "webp" });
  });

  it("whenDetect_givenRiffThatIsNotWebp_thenNull", () => {
    expect(detectImageType(new TextEncoder().encode("RIFF0000WAVE"))).toBeNull();
  });

  it("whenDetect_givenHtml_thenNull", () => {
    expect(detectImageType(new TextEncoder().encode("<html></html>"))).toBeNull();
  });

  it("whenDetect_givenEmpty_thenNull", () => {
    expect(detectImageType(new Uint8Array())).toBeNull();
  });
});
