"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateGeneralSettings = exports.getGeneralSettings = exports.createGeneralSettings = void 0;
const appError_1 = require("../../errors/appError");
const cloudinary_helpers_1 = require("../../utils/cloudinary.helpers");
const general_settings_model_1 = require("./general-settings.model");
const general_settings_validation_1 = require("./general-settings.validation");
const PLAIN_FIELDS = [
    "mobileNo",
    "alternateMobileNo",
    "mail",
    "alternateEmail",
    "address",
    "addressIframe",
    "workingHrs",
    "facebook",
    "instagram",
    "linkedin",
    "twitter",
    "youtube",
    "whatsApp",
    "footerDesc",
    "footerCopyrights",
];
const IMAGE_FIELDS = ["logo", "favicon"];
// Uploaded file wins; otherwise accept a URL sent in the JSON body
const getImage = (req, name) => {
    var _a, _b, _c, _d;
    const files = req.files;
    return (_c = (_b = (_a = files === null || files === void 0 ? void 0 : files[name]) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.path) !== null && _c !== void 0 ? _c : (_d = req.body) === null || _d === void 0 ? void 0 : _d[name];
};
const buildPayload = (req) => {
    var _a;
    const body = (_a = req.body) !== null && _a !== void 0 ? _a : {};
    const payload = {};
    for (const f of PLAIN_FIELDS)
        payload[f] = body[f];
    for (const f of IMAGE_FIELDS)
        payload[f] = getImage(req, f);
    return payload;
};
// POST: create the settings once. Fails if they already exist (use PUT to update).
const createGeneralSettings = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const existing = yield general_settings_model_1.GeneralSettings.findOne();
        if (existing) {
            yield (0, cloudinary_helpers_1.deleteCloudinaryImages)((0, cloudinary_helpers_1.getUploadedPaths)(req));
            return next(new appError_1.appError("Settings already exist. Use PUT to update them.", 400));
        }
        const validated = general_settings_validation_1.updateGeneralSettingsSchema.parse(buildPayload(req));
        // keep only the fields that were actually sent
        const data = Object.fromEntries(Object.entries(validated).filter(([, v]) => v !== undefined && v !== ""));
        if (Object.keys(data).length === 0) {
            yield (0, cloudinary_helpers_1.deleteCloudinaryImages)((0, cloudinary_helpers_1.getUploadedPaths)(req));
            return next(new appError_1.appError("No data provided", 400));
        }
        const created = yield general_settings_model_1.GeneralSettings.create(data);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Settings created successfully",
            data: created,
        });
    }
    catch (error) {
        yield (0, cloudinary_helpers_1.deleteCloudinaryImages)((0, cloudinary_helpers_1.getUploadedPaths)(req)); // don't orphan uploads
        next(error);
    }
});
exports.createGeneralSettings = createGeneralSettings;
const getGeneralSettings = (_req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const settings = yield general_settings_model_1.GeneralSettings.findOne();
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: settings
                ? "Settings retrieved successfully"
                : "Settings not created yet",
            data: settings,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getGeneralSettings = getGeneralSettings;
// creates the settings on first save, updates them afterwards
const updateGeneralSettings = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const existing = yield general_settings_model_1.GeneralSettings.findOne();
        const validated = general_settings_validation_1.updateGeneralSettingsSchema.parse(buildPayload(req));
        // "" is kept for text fields so they can be cleared; images only change when sent
        const $set = {};
        for (const field of PLAIN_FIELDS) {
            if (validated[field] !== undefined)
                $set[field] = validated[field];
        }
        for (const field of IMAGE_FIELDS) {
            if (validated[field])
                $set[field] = validated[field];
        }
        if (Object.keys($set).length === 0) {
            yield (0, cloudinary_helpers_1.deleteCloudinaryImages)((0, cloudinary_helpers_1.getUploadedPaths)(req));
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield general_settings_model_1.GeneralSettings.findOneAndUpdate({}, { $set }, { new: true, upsert: true, runValidators: true });
        // Delete replaced images only after a successful DB write
        for (const field of IMAGE_FIELDS) {
            const next_ = validated[field];
            const old = existing === null || existing === void 0 ? void 0 : existing.get(field);
            if (next_ && old && next_ !== old) {
                yield (0, cloudinary_helpers_1.deleteCloudinaryImage)(old);
            }
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: existing
                ? "Settings updated successfully"
                : "Settings created successfully",
            data: updated,
        });
    }
    catch (error) {
        yield (0, cloudinary_helpers_1.deleteCloudinaryImages)((0, cloudinary_helpers_1.getUploadedPaths)(req)); // don't orphan new uploads
        next(error);
    }
});
exports.updateGeneralSettings = updateGeneralSettings;
