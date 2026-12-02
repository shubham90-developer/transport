"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_dns_1 = __importDefault(require("node:dns"));
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const routes_1 = __importDefault(require("./app/routes"));
const notFound_1 = __importDefault(require("./app/middlewares/notFound"));
const globalErrorHandler_1 = __importDefault(require("./app/middlewares/globalErrorHandler"));
const swagger_1 = require("./app/config/swagger");
const firebase_1 = require("./app/config/firebase");
// Fix for MongoDB Atlas "querySrv EBADRESP"
node_dns_1.default.setServers(["8.8.8.8", "1.1.1.1"]);
const app = (0, express_1.default)();
// Initialize Firebase Admin SDK (for both Google Auth and Push Notifications)
try {
    (0, firebase_1.initializeFirebase)();
}
catch (error) {
    console.warn("⚠️ Firebase not initialized - Google auth and push notifications will not work");
}
// CORS configuration
app.use((0, cors_1.default)({
    origin: [
        "http://localhost:3000",
        "http://localhost:3001",
        "https://narodetransport.com",
        "https://admin.narodetransport.com",
    ],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"],
    allowedHeaders: [
        "Content-Type",
        "Authorization",
        "X-Requested-With",
        "Accept",
        "Origin",
        // TUS protocol headers for video uploads
        "Tus-Resumable",
        "Upload-Length",
        "Upload-Metadata",
        "Upload-Offset",
        "Upload-Concat",
        "Upload-Defer-Length",
        "X-HTTP-Method-Override",
        "X-Request-ID",
    ],
    exposedHeaders: [
        "Location",
        "Upload-Offset",
        "Upload-Length",
        "Tus-Version",
        "Tus-Resumable",
        "Tus-Max-Size",
        "Tus-Extension",
        "Upload-Metadata",
        "Stream-Media-Id",
    ],
    credentials: true,
}));
// parsers
app.use(express_1.default.json());
// swagger configuration
(0, swagger_1.setupSwagger)(app);
// application routes
app.use("/v1/api", routes_1.default);
const entryRoute = (req, res) => {
    res.send("Server is running...");
};
app.get("/", entryRoute);
app.get("/version", (req, res) => {
    res.json({ v: "cors-test-1" });
});
// Not Found
app.use(notFound_1.default);
app.use(globalErrorHandler_1.default);
exports.default = app;
