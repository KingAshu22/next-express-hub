// app/api/vendor-integrations/route.js
import { connectToDB } from "@/app/_utils/mongodb"
import { withAuth } from "@/lib/auth/server"
import { ADMIN_ONLY } from "@/lib/auth/config"
import VendorIntegration from "@/models/VendorIntegration"

// GET - List all vendor integrations
export const GET = withAuth(async (request, _ctx, session) => {
  try {
    await connectToDB()

    const { searchParams } = new URL(request.url)
    const softwareType = searchParams.get("softwareType")
    const isActive = searchParams.get("isActive")

    // Build query
    const query = {}
    if (softwareType) query.softwareType = softwareType
    if (isActive !== null) query.isActive = isActive === "true"

    const vendors = await VendorIntegration.find(query)
      .select("-xpressionCredentials.password -itdCredentials.password -itdCredentials.cachedToken -m5cCredentials.password -m5cCredentials.cachedToken -skynetCredentials.password -skynetCredentials.cachedToken")
      .sort({ createdAt: -1 })

    return new Response(
      JSON.stringify({
        success: true,
        data: vendors,
        count: vendors.length,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    )
  } catch (error) {
    console.error("Error fetching vendor integrations:", error)
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || "Failed to fetch vendor integrations",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    )
  }
}, { roles: ADMIN_ONLY })

// POST - Create new vendor integration
export const POST = withAuth(async (request, _ctx, session) => {
  try {
    await connectToDB()

    const body = await request.json()
    const {
      vendorName,
      vendorCode,
      softwareType,
      description,
      xpressionCredentials,
      itdCredentials,
      tech440Credentials,
      m5cCredentials,
      skynetCredentials,
    } = body

    // Validation
    if (!vendorName || !vendorCode || !softwareType) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Vendor name, vendor code, and software type are required",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      )
    }

    // Check for duplicate vendor code
    const existingVendor = await VendorIntegration.findOne({
      vendorCode: vendorCode.toUpperCase()
    })

    if (existingVendor) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Vendor code already exists",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      )
    }

    // Validate credentials based on software type
    if (softwareType === "xpression") {
      if (!xpressionCredentials?.userId ||
        !xpressionCredentials?.password ||
        !xpressionCredentials?.customerCode) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "Xpression credentials (userId, password, customerCode) are required",
          }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        )
      }
    }

    if (softwareType === "itd") {
      if (!itdCredentials?.companyId ||
        !itdCredentials?.email ||
        !itdCredentials?.password) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "ITD credentials (companyId, email, password) are required",
          }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        )
      }
    }

    if (softwareType === "dhl") {
      if (!body.dhlCredentials?.apiKey) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "DHL Credentials (apiKey) are required",
          }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        )
      }
    }

    if (softwareType === "tech440") {
    if (!tech440Credentials?.username || !tech440Credentials?.password || !tech440Credentials?.apiKey) {
       return new Response(JSON.stringify({ success: false, error: "Tech440 username, password and api_key are required" }), { status: 400 })
    }
  }

    if (softwareType === "m5c") {
      if (!m5cCredentials?.username || !m5cCredentials?.password || !m5cCredentials?.accountCode) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "M5C username, password, and account code are required",
          }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        )
      }
    }

    if (softwareType === "skynet") {
      if (!skynetCredentials?.email || !skynetCredentials?.password) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "SkyNet credentials (email, password) are required",
          }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        )
      }
    }

    // Create vendor integration
    const vendorData = {
      vendorName,
      vendorCode: vendorCode.toUpperCase(),
      softwareType,
      description: description || "",
      isActive: true,
    }

    if (softwareType === "xpression") {
      vendorData.xpressionCredentials = {
        apiUrl: xpressionCredentials.apiUrl || "http://courierjourney.xpresion.in/api/v1/Awbentry/Awbentry",
        trackingUrl: xpressionCredentials.trackingUrl || "http://courierjourney.xpresion.in/api/v1/Tracking/Tracking",
        userId: xpressionCredentials.userId,
        password: xpressionCredentials.password,
        customerCode: xpressionCredentials.customerCode,
        originName: xpressionCredentials.originName || "BOM",
        services: xpressionCredentials.services || [],
      }
    }

    if (softwareType === "itd") {
      vendorData.itdCredentials = {
        apiUrl: itdCredentials.apiUrl || "https://online.expressimpex.com/docket_api",
        trackingApiUrl: itdCredentials.trackingApiUrl || "",
        trackingCompanyId: itdCredentials.trackingCompanyId ? parseInt(itdCredentials.trackingCompanyId, 10) : null,
        trackingCustomerCode: itdCredentials.trackingCustomerCode || "",
        companyId: itdCredentials.companyId,
        email: itdCredentials.email,
        password: itdCredentials.password,
        services: itdCredentials.services || [],
      }
    }

    if (softwareType === "dhl") {
      vendorData.dhlCredentials = {
        apiKey: body.dhlCredentials.apiKey
      }
    }

    if (softwareType === "tech440") {
    vendorData.tech440Credentials = {
      apiUrl: tech440Credentials.apiUrl || "https://transitpl.com/api",
      username: tech440Credentials.username,
      password: tech440Credentials.password,
      apiKey: tech440Credentials.apiKey,
      services: tech440Credentials.services || []
    }
  }

    if (softwareType === "m5c") {
      vendorData.m5cCredentials = {
        apiUrl: m5cCredentials.apiUrl || "http://apiv2.m5clogs.com",
        username: m5cCredentials.username,
        password: m5cCredentials.password,
        accountCode: m5cCredentials.accountCode,
        accessKey: m5cCredentials.accessKey || "",
        services: m5cCredentials.services || [],
      }
    }

    if (softwareType === "skynet") {
      const trackingCompanyId = parseInt(skynetCredentials.trackingCompanyId, 10)
      vendorData.skynetCredentials = {
        apiUrl: skynetCredentials.apiUrl || "https://skylink.skynetww.com/docket_api",
        trackingApiUrl:
          skynetCredentials.trackingApiUrl || "https://admin.skylink.skynetww.com/api/tracking_api",
        trackingCompanyId: isNaN(trackingCompanyId) ? 3 : trackingCompanyId,
        trackingCustomerCode: skynetCredentials.trackingCustomerCode || "",
        originCode: (skynetCredentials.originCode || "BOM").trim().toUpperCase(),
        email: skynetCredentials.email,
        password: skynetCredentials.password,
        services: skynetCredentials.services || [],
      }
    }

    const vendor = await VendorIntegration.create(vendorData)

    // Remove sensitive data from response
    const responseData = vendor.toObject()
    if (responseData.xpressionCredentials) {
      delete responseData.xpressionCredentials.password
    }
    if (responseData.itdCredentials) {
      delete responseData.itdCredentials.password
      delete responseData.itdCredentials.cachedToken
    }
    if (responseData.tech440Credentials) {
      delete responseData.tech440Credentials.password
      delete responseData.tech440Credentials.apiKey // optional to strip api key
  }
    if (responseData.m5cCredentials) {
      delete responseData.m5cCredentials.password
      delete responseData.m5cCredentials.cachedToken
    }
    if (responseData.skynetCredentials) {
      delete responseData.skynetCredentials.password
      delete responseData.skynetCredentials.cachedToken
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Vendor integration created successfully",
        data: responseData,
      }),
      { status: 201, headers: { "Content-Type": "application/json" } }
    )
  } catch (error) {
    console.error("Error creating vendor integration:", error)
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || "Failed to create vendor integration",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    )
  }
}, { roles: ADMIN_ONLY })
