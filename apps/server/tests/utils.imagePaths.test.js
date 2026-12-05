"use strict";
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
const { resolveImageFolder } = require("../src/utils/imagePaths");
const { buildFileUrl, findFileUrl } = require("../src/utils/fileDto");
const Files = require("../src/controllers/File");

const PUBLIC_IMAGES_DIR = path.resolve(__dirname, "../public/images");

describe("imagePaths – resolveImageFolder", () => {
  it("maps hero slots to hero folder", () => {
    expect(resolveImageFolder("site_settings", "hero_doctor_img")).toBe("hero");
    expect(resolveImageFolder("site_settings", "hero_clinic_img")).toBe("hero");
  });

  it("maps diagnostic slot to diagnostic folder", () => {
    expect(resolveImageFolder("site_settings", "diagnostic_img")).toBe("diagnostic");
  });

  it("maps about slots to about folder", () => {
    expect(resolveImageFolder("site_settings", "specialist_img")).toBe("about");
    expect(resolveImageFolder("site_settings", "about_clinic_img")).toBe("about");
    expect(resolveImageFolder("site_settings", "about_consult_img")).toBe("about");
  });

  it("keeps logo_img in site_settings and other tables in their own folders", () => {
    expect(resolveImageFolder("site_settings", "logo_img")).toBe("site_settings");
    expect(resolveImageFolder("clinic_services", "service_img")).toBe("clinic_services");
    expect(resolveImageFolder("consultations", "consultation_img")).toBe("consultations");
    expect(resolveImageFolder("testimonials", "testimonial_img")).toBe("testimonials");
  });
});

describe("fileDto – buildFileUrl & findFileUrl", () => {
  it("builds section-specific URLs for site_settings slots", () => {
    expect(
      buildFileUrl({
        table_name: "site_settings",
        name_used: "hero_doctor_img",
        name: "hero-doctor",
        ext: "webp",
        sizes: { size: 1234 },
      }),
    ).toBe("/images/hero/hero-doctor.webp");

    expect(
      buildFileUrl({
        table_name: "site_settings",
        name_used: "about_clinic_img",
        name: "about-clinic",
        ext: "webp",
        sizes: { size: 1234 },
      }),
    ).toBe("/images/about/about-clinic.webp");

    expect(
      buildFileUrl({
        table_name: "site_settings",
        name_used: "diagnostic_img",
        name: "diagnostic",
        ext: "webp",
        sizes: { size: 1234 },
      }),
    ).toBe("/images/diagnostic/diagnostic.webp");
  });

  it("returns the latest file URL when multiple rows share name_used", () => {
    const files = [
      { id: 1, table_name: "site_settings", name_used: "hero_doctor_img", name: "old", ext: "webp" },
      { id: 5, table_name: "site_settings", name_used: "hero_doctor_img", name: "newest", ext: "webp" },
    ];
    expect(findFileUrl(files, "hero_doctor_img")).toBe("/images/hero/newest.webp");
  });
});

describe("File controller – replace", () => {
  it("saves into the dedicated section folder and destroys all existing rows for the slot", async () => {
    const pngBuffer = await sharp({
      create: { width: 4, height: 4, channels: 4, background: { r: 2, g: 176, b: 175, alpha: 1 } },
    })
      .png()
      .toBuffer();

    const destroyA = jest.fn().mockResolvedValue(undefined);
    const destroyB = jest.fn().mockResolvedValue(undefined);
    const destroyOther = jest.fn().mockResolvedValue(undefined);

    class SiteSetting {
      constructor() {
        this.id = 1;
        this.files = [
          { id: 10, name_used: "hero_doctor_img", destroy: destroyA },
          { id: 11, name_used: "hero_doctor_img", destroy: destroyB },
          { id: 12, name_used: "hero_clinic_img", destroy: destroyOther },
        ];
      }
    }

    const model = new SiteSetting();
    const upload = {
      name: "test-doctor.png",
      mimetype: "image/png",
      size: pngBuffer.length,
      data: pngBuffer,
    };

    const result = await new Files(model, upload).replace("hero_doctor_img");
    expect(result.status).toBe("success");
    expect(destroyA).toHaveBeenCalledTimes(1);
    expect(destroyB).toHaveBeenCalledTimes(1);
    expect(destroyOther).not.toHaveBeenCalled();
    expect(model.files.map((f) => f.id)).toEqual([12]);

    const savedPath = path.join(
      PUBLIC_IMAGES_DIR,
      "hero",
      `${result.table.name}.${result.table.ext}`,
    );
    expect(fs.existsSync(savedPath)).toBe(true);
    fs.unlinkSync(savedPath);
  });
});
