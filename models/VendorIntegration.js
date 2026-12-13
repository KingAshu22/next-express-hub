// models/VendorIntegration.js
import mongoose from "mongoose"

// Service schema for ITD Software
const ITDServiceSchema = new mongoose.Schema({
  serviceName: { type: String, required: true },
  serviceCode: { type: String, required: true },
  apiServiceCode: { type: String, required: true },
})

// Service schema for Xpression Software
const XpressionServiceSchema = new mongoose.Schema({
  serviceName: { type: String, required: true },
  vendorCode: { type: String, default: "" },
  productCode: { type: String, default: "SPX" },
})

const Tech440ServiceSchema = new mongoose.Schema({
  serviceName: { type: String, required: true },
  serviceCode: { type: String, required: true }, // e.g., "TP05", "DHL1"
  packageCode: { type: String, default: "NDX" }, // "NDX" or "DOC"
})

const M5CServiceSchema = new mongoose.Schema({
  serviceName: { type: String, required: true },
  serviceCode: { type: String, required: true },
  goodsDesc: { type: String, default: "NDox" },
  thirdPartyLabel: { type: Boolean, default: false },
})

// Xpression credentials schema
const XpressionCredentialsSchema = new mongoose.Schema({
  apiUrl: { 
    type: String, 
    required: true,
    default: "http://courierjourney.xpresion.in/api/v1/Awbentry/Awbentry"
  },
  trackingUrl: {
    type: String,
    default: "http://courierjourney.xpresion.in/api/v1/Tracking/Tracking"
  },
  userId: { type: String, required: true },
  password: { type: String, required: true },
  customerCode: { type: String, required: true },
  originName: { type: String, default: "BOM" },
  services: [XpressionServiceSchema],
})

// ITD credentials schema
const ITDCredentialsSchema = new mongoose.Schema({
  apiUrl: { 
    type: String, 
    required: true,
    default: "https://online.expressimpex.com/docket_api"
  },
  trackingApiUrl: {
    type: String,
    default: ""
  },
  trackingCompanyId: {
    type: Number,
    default: null
  },
  trackingCustomerCode: {
    type: String,
    default: ""
  },
  companyId: { type: Number, required: true },
  email: { type: String, required: true },
  password: { type: String, required: true },
  services: [ITDServiceSchema],
  cachedToken: { type: String, default: null },
  cachedCustomerId: { type: Number, default: null },
  tokenExpiresAt: { type: Date, default: null },
})

// SkyNet (Skylink) runs on the same docket_api platform as ITD: bearer token
// from /get_token (email + password, no company id), dockets via /create_docket,
// tracking via admin.skylink.../api/tracking_api/get_tracking_data
const SkyNetServiceSchema = new mongoose.Schema({
  serviceName: { type: String, required: true },
  serviceCode: { type: String, default: "" },
  apiServiceCode: { type: String, required: true },
  vendorCode: { type: String, default: "" }, // api_vendor_code
})

const SkyNetCredentialsSchema = new mongoose.Schema({
  apiUrl: {
    type: String,
    required: true,
    default: "https://skylink.skynetww.com/docket_api",
  },
  trackingApiUrl: {
    type: String,
    default: "https://admin.skylink.skynetww.com/api/tracking_api",
  },
  trackingCompanyId: { type: Number, default: 3 },
  // origin_code on create_docket: SkyNet contracts are set up per origin hub (e.g. BOM)
  originCode: { type: String, default: "BOM", uppercase: true, trim: true },
  trackingCustomerCode: { type: String, default: "" },
  email: { type: String, required: true },
  password: { type: String, required: true },
  services: [SkyNetServiceSchema],
  cachedToken: { type: String, default: null },
  cachedCustomerId: { type: Number, default: null },
  tokenExpiresAt: { type: Date, default: null },
})

const DHLCredentialsSchema = new mongoose.Schema({
  apiKey: { type: String, required: true },
})

const Tech440CredentialsSchema = new mongoose.Schema({
  apiUrl: { 
    type: String, 
    required: true,
    default: "https://transitpl.com/api" 
  },
  username: { type: String, required: true },
  password: { type: String, required: true },
  apiKey: { type: String, required: true }, // The JSON body api_key
  services: [Tech440ServiceSchema],
})

const M5CCredentialsSchema = new mongoose.Schema({
  apiUrl: {
    type: String,
    required: true,
    default: "http://apiv2.m5clogs.com",
  },
  username: { type: String, required: true },
  password: { type: String, required: true },
  accountCode: { type: String, required: true },
  accessKey: { type: String, default: "" },
  services: [M5CServiceSchema],
  cachedToken: { type: String, default: null },
  tokenExpiresAt: { type: Date, default: null },
})

// Main Vendor Integration schema
const VendorIntegrationSchema = new mongoose.Schema(
  {
    vendorName: { 
      type: String, 
      required: true,
      trim: true,
    },
    vendorCode: {
      type: String,
      required: true,
      unique: true,  // This already creates an index
      uppercase: true,
      trim: true,
    },
    softwareType: { 
      type: String, 
      enum: ["xpression", "itd", "dhl", "tech440", "skynet", "skart", "m5c"], 
      required: true 
    },
    isActive: { type: Boolean, default: true },
    // Controls only whether this vendor's live rates are fetched/shown on the
    // Get Rates comparison page — independent of `isActive` (which also gates
    // AWB booking/tracking). A vendor can stay active for bookings while its
    // rates are hidden from the comparison tool, or vice versa.
    rateFetchEnabled: { type: Boolean, default: true },
    description: { type: String, default: "" },
    
    xpressionCredentials: {
      type: XpressionCredentialsSchema,
      default: null,
    },
    itdCredentials: {
      type: ITDCredentialsSchema,
      default: null,
    },
    dhlCredentials: {
      type: DHLCredentialsSchema,
      default: null,
    },

    tech440Credentials: {
      type: Tech440CredentialsSchema,
      default: null,
    },

    m5cCredentials: {
      type: M5CCredentialsSchema,
      default: null,
    },

    skynetCredentials: {
      type: SkyNetCredentialsSchema,
      default: null,
    },
    
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    lastUsedAt: { type: Date, default: null },
    usageCount: { type: Number, default: 0 },
  },
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
)

// Virtual to get all services
VendorIntegrationSchema.virtual("allServices").get(function () {
  if (this.softwareType === "xpression" && this.xpressionCredentials) {
    return this.xpressionCredentials.services.map(s => ({
      name: s.serviceName,
      code: s.serviceName,
      apiCode: s.serviceName,
    }))
  }
  if (this.softwareType === "itd" && this.itdCredentials) {
    return this.itdCredentials.services.map(s => ({
      name: s.serviceName,
      code: s.serviceCode,
      apiCode: s.apiServiceCode,
    }))
  }

  if (this.softwareType === "dhl") {
    return [{ name: "DHL Express", code: "DHL", apiCode: "DHL" }]
  }

  if (this.softwareType === "tech440" && this.tech440Credentials) {
    return this.tech440Credentials.services.map(s => ({
      name: s.serviceName,
      code: s.serviceCode,
      apiCode: s.serviceCode,
      packageCode: s.packageCode,
    }))
  }
  if (this.softwareType === "skynet" && this.skynetCredentials) {
    return this.skynetCredentials.services.map(s => ({
      name: s.serviceName,
      code: s.serviceCode || s.apiServiceCode,
      apiCode: s.apiServiceCode,
    }))
  }
  if (this.softwareType === "m5c" && this.m5cCredentials) {
    return this.m5cCredentials.services.map(s => ({
      name: s.serviceName,
      code: s.serviceCode,
      apiCode: s.serviceCode,
      goodsDesc: s.goodsDesc,
      thirdPartyLabel: s.thirdPartyLabel,
    }))
  }
  return []
})

// Only add compound index (vendorCode already has unique index)
VendorIntegrationSchema.index({ softwareType: 1, isActive: 1 })

export default mongoose.models.VendorIntegration || 
  mongoose.model("VendorIntegration", VendorIntegrationSchema)
