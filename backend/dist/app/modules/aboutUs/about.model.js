"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.AboutUs = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const highlightSchema = new mongoose_1.Schema({
    title: { type: String, required: true, trim: true },
}, { _id: false });
const overviewValueSchema = new mongoose_1.Schema({
    title: { type: String, required: true, trim: true },
    shortDesc: { type: String, required: true, trim: true },
}, { _id: false });
const coreValueSchema = new mongoose_1.Schema({
    icon: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    shortDesc: { type: String, required: true, trim: true },
}, { _id: false });
const aboutUsSchema = new mongoose_1.Schema({
    title: { type: String, required: true, trim: true },
    subTitle: { type: String, required: true, trim: true },
    shortDesc: { type: String, required: true, trim: true },
    img: { type: String, required: true, trim: true },
    imgOverTitle: { type: String, required: true, trim: true },
    values: { type: [highlightSchema], default: [] },
    overviewTitle: { type: String, required: true, trim: true },
    overviewSubTitle: { type: String, required: true, trim: true },
    overviewShortDesc: { type: String, required: true, trim: true },
    overviewDesc: { type: String, required: true, trim: true },
    overviewValues: { type: [overviewValueSchema], default: [] },
    corrvalueTitle: { type: String, required: true, trim: true },
    corrvalueSubTitle: { type: String, required: true, trim: true },
    corrvalue: { type: [coreValueSchema], default: [] },
    isDeleted: { type: Boolean, default: false },
}, {
    timestamps: true,
    toJSON: {
        transform: (_doc, ret) => {
            const fmt = (d) => new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
            ret.createdAt = fmt(ret.createdAt);
            ret.updatedAt = fmt(ret.updatedAt);
            return ret;
        },
    },
});
exports.AboutUs = mongoose_1.default.model("AboutUs", aboutUsSchema);
