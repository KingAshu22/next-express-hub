// components/VendorIntegrationForm.jsx
"use client"

import { useState, useEffect } from "react"

const DEFAULT_ITD_SERVICES = [
  { serviceName: "DPD CLASSIC", serviceCode: "DPD CLASSIC", apiServiceCode: "DPD CLASSIC" },
  { serviceName: "DPD UK NEXT DAY", serviceCode: "DPD UK NEXT DAY", apiServiceCode: "DPD UK NEXT DAY" },
  { serviceName: "USA SELF", serviceCode: "USA SELF", apiServiceCode: "USA SELF" },
  { serviceName: "VIA LHR", serviceCode: "VIA LHR PL", apiServiceCode: "VIA LHR PL" },
]

const EMPTY_SKYNET_SERVICE = { serviceName: "", serviceCode: "", apiServiceCode: "", vendorCode: "" }

// SkyNet (Skylink) runs on the ITD docket_api platform: login is email +
// password only; tracking uses api_company_id 3 plus your customer code.
const DEFAULT_SKYNET = {
  apiUrl: "https://skylink.skynetww.com/docket_api",
  trackingApiUrl: "https://admin.skylink.skynetww.com/api/tracking_api",
  trackingCompanyId: "3",
  trackingCustomerCode: "",
  originCode: "BOM",
  email: "",
  password: "",
  services: [{ ...EMPTY_SKYNET_SERVICE }],
}

export default function VendorIntegrationForm({ 
  onSuccess, 
  editData = null,
  onCancel 
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  
  const [formData, setFormData] = useState({
    vendorName: "",
    vendorCode: "",
    softwareType: "xpression",
    description: "",
    xpression: {
      apiUrl: "http://courierjourney.xpresion.in/api/v1/Awbentry/Awbentry",
      trackingUrl: "http://courierjourney.xpresion.in/api/v1/Tracking/Tracking",
      userId: "",
      password: "",
      customerCode: "",
      originName: "BOM",
      services: [{ serviceName: "", vendorCode: "", productCode: "SPX" }],
    },
    itd: {
      apiUrl: "https://online.expressimpex.com/docket_api",
      trackingApiUrl: "",
      trackingCompanyId: "",
      trackingCustomerCode: "",
      companyId: "",
      email: "",
      password: "",
      services: [...DEFAULT_ITD_SERVICES],
    },
    tech440: {
      apiUrl: "https://transitpl.com/api",
      username: "",
      password: "",
      apiKey: "",
      services: [{ serviceName: "Express", serviceCode: "TP05", packageCode: "NDX" }],
    },
    dhl: {
      apiKey: "",
    },
    m5c: {
      apiUrl: "http://apiv2.m5clogs.com",
      username: "",
      password: "",
      accountCode: "",
      accessKey: "",
      services: [{ serviceName: "M5C Express", serviceCode: "", goodsDesc: "NDox", thirdPartyLabel: false }],
    },
    skynet: { ...DEFAULT_SKYNET, services: [{ ...EMPTY_SKYNET_SERVICE }] },
  })
  
  // Load edit data if provided
  useEffect(() => {
    if (editData) {
      const newFormData = {
        vendorName: editData.vendorName || "",
        vendorCode: editData.vendorCode || "",
        softwareType: editData.softwareType || "xpression",
        description: editData.description || "",
        xpression: {
          apiUrl: editData.xpressionCredentials?.apiUrl || "http://courierjourney.xpresion.in/api/v1/Awbentry/Awbentry",
          trackingUrl: editData.xpressionCredentials?.trackingUrl || "http://courierjourney.xpresion.in/api/v1/Tracking/Tracking",
          userId: editData.xpressionCredentials?.userId || "",
          password: "", // Don't pre-fill password
          customerCode: editData.xpressionCredentials?.customerCode || "",
          originName: editData.xpressionCredentials?.originName || "BOM",
          services: editData.xpressionCredentials?.services?.length > 0 
            ? editData.xpressionCredentials.services 
            : [{ serviceName: "", vendorCode: "", productCode: "SPX" }],
        },
        itd: {
          apiUrl: editData.itdCredentials?.apiUrl || "https://online.expressimpex.com/docket_api",
          trackingApiUrl: editData.itdCredentials?.trackingApiUrl || "",
          trackingCompanyId: editData.itdCredentials?.trackingCompanyId?.toString() || "",
          trackingCustomerCode: editData.itdCredentials?.trackingCustomerCode || "",
          companyId: editData.itdCredentials?.companyId?.toString() || "",
          email: editData.itdCredentials?.email || "",
          password: "", // Don't pre-fill password
          services: editData.itdCredentials?.services?.length > 0 
            ? editData.itdCredentials.services 
            : [...DEFAULT_ITD_SERVICES],
        },
        tech440: {
          apiUrl: editData.tech440Credentials?.apiUrl || "https://transitpl.com/api",
          username: editData.tech440Credentials?.username || "",
          password: "", // Security: don't prefill
          apiKey: editData.tech440Credentials?.apiKey || "",
          services: editData.tech440Credentials?.services?.length > 0 
            ? editData.tech440Credentials.services 
            : [{ serviceName: "Express", serviceCode: "TP05", packageCode: "NDX" }],
        },
        dhl: {
          apiKey: editData.dhlCredentials?.apiKey || "",
        },
        m5c: {
          apiUrl: editData.m5cCredentials?.apiUrl || "http://apiv2.m5clogs.com",
          username: editData.m5cCredentials?.username || "",
          password: "",
          accountCode: editData.m5cCredentials?.accountCode || "",
          accessKey: editData.m5cCredentials?.accessKey || "",
          services: editData.m5cCredentials?.services?.length > 0
            ? editData.m5cCredentials.services
            : [{ serviceName: "M5C Express", serviceCode: "", goodsDesc: "NDox", thirdPartyLabel: false }],
        },
        skynet: {
          apiUrl: editData.skynetCredentials?.apiUrl || DEFAULT_SKYNET.apiUrl,
          trackingApiUrl: editData.skynetCredentials?.trackingApiUrl || DEFAULT_SKYNET.trackingApiUrl,
          trackingCompanyId: editData.skynetCredentials?.trackingCompanyId?.toString() || DEFAULT_SKYNET.trackingCompanyId,
          trackingCustomerCode: editData.skynetCredentials?.trackingCustomerCode || "",
          originCode: editData.skynetCredentials?.originCode || DEFAULT_SKYNET.originCode,
          email: editData.skynetCredentials?.email || "",
          password: "", // Don't pre-fill password
          services: editData.skynetCredentials?.services?.length > 0
            ? editData.skynetCredentials.services.map(svc => ({ ...EMPTY_SKYNET_SERVICE, ...svc }))
            : [{ ...EMPTY_SKYNET_SERVICE }],
        },
      }
      
      console.log("Loading edit data:", newFormData)
      setFormData(newFormData)
    }
  }, [editData])
  
  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }
  
  const handleCredentialChange = (type, field, value) => {
    setFormData(prev => ({
      ...prev,
      [type]: {
        ...prev[type],
        [field]: value,
      },
    }))
  }
  
  // Xpression service handlers
  const handleXpressionServiceChange = (index, field, value) => {
    const newServices = [...formData.xpression.services]
    newServices[index] = { ...newServices[index], [field]: value }
    handleCredentialChange("xpression", "services", newServices)
  }
  
  const addXpressionService = () => {
    handleCredentialChange("xpression", "services", [
      ...formData.xpression.services,
      { serviceName: "", vendorCode: "", productCode: "SPX" },
    ])
  }
  
  const removeXpressionService = (index) => {
    if (formData.xpression.services.length > 1) {
      const newServices = formData.xpression.services.filter((_, i) => i !== index)
      handleCredentialChange("xpression", "services", newServices)
    }
  }
  
  // ITD service handlers
  const handleITDServiceChange = (index, field, value) => {
    const newServices = [...formData.itd.services]
    newServices[index] = { ...newServices[index], [field]: value }
    handleCredentialChange("itd", "services", newServices)
  }
  
  const addITDService = () => {
    handleCredentialChange("itd", "services", [
      ...formData.itd.services,
      { serviceName: "", serviceCode: "", apiServiceCode: "" },
    ])
  }
  
  const removeITDService = (index) => {
    if (formData.itd.services.length > 1) {
      const newServices = formData.itd.services.filter((_, i) => i !== index)
      handleCredentialChange("itd", "services", newServices)
    }
  }

  const handleTech440ServiceChange = (index, field, value) => {
    const newServices = [...formData.tech440.services]
    newServices[index] = { ...newServices[index], [field]: value }
    handleCredentialChange("tech440", "services", newServices)
  }
  
  const addTech440Service = () => {
    handleCredentialChange("tech440", "services", [
      ...formData.tech440.services,
      { serviceName: "", serviceCode: "", packageCode: "NDX" },
    ])
  }
  
  const removeTech440Service = (index) => {
    if (formData.tech440.services.length > 1) {
      const newServices = formData.tech440.services.filter((_, i) => i !== index)
      handleCredentialChange("tech440", "services", newServices)
    }
  }

  const handleM5CServiceChange = (index, field, value) => {
    const newServices = [...formData.m5c.services]
    newServices[index] = { ...newServices[index], [field]: value }
    handleCredentialChange("m5c", "services", newServices)
  }

  const addM5CService = () => {
    handleCredentialChange("m5c", "services", [
      ...formData.m5c.services,
      { serviceName: "", serviceCode: "", goodsDesc: "NDox", thirdPartyLabel: false },
    ])
  }

  const removeM5CService = (index) => {
    if (formData.m5c.services.length > 1) {
      const newServices = formData.m5c.services.filter((_, i) => i !== index)
      handleCredentialChange("m5c", "services", newServices)
    }
  }
  
  const handleSkyNetServiceChange = (index, field, value) => {
    const newServices = [...formData.skynet.services]
    newServices[index] = { ...newServices[index], [field]: value }
    handleCredentialChange("skynet", "services", newServices)
  }

  const addSkyNetService = () => {
    handleCredentialChange("skynet", "services", [
      ...formData.skynet.services,
      { ...EMPTY_SKYNET_SERVICE },
    ])
  }

  const removeSkyNetService = (index) => {
    if (formData.skynet.services.length > 1) {
      const newServices = formData.skynet.services.filter((_, i) => i !== index)
      handleCredentialChange("skynet", "services", newServices)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    
    try {
      const payload = {
        vendorName: formData.vendorName,
        vendorCode: formData.vendorCode,
        softwareType: formData.softwareType,
        description: formData.description,
      }
      
      if (formData.softwareType === "xpression") {
        payload.xpressionCredentials = {
          apiUrl: formData.xpression.apiUrl,
          trackingUrl: formData.xpression.trackingUrl,
          userId: formData.xpression.userId,
          password: formData.xpression.password, // Will be ignored if empty on update
          customerCode: formData.xpression.customerCode,
          originName: formData.xpression.originName,
          services: formData.xpression.services.filter(s => s.serviceName),
        }
      } else if (formData.softwareType === "itd") {
        payload.itdCredentials = {
          apiUrl: formData.itd.apiUrl,
          trackingApiUrl: formData.itd.trackingApiUrl,
          trackingCompanyId: formData.itd.trackingCompanyId,
          trackingCustomerCode: formData.itd.trackingCustomerCode,
          companyId: parseInt(formData.itd.companyId, 10),
          email: formData.itd.email,
          password: formData.itd.password, // Will be ignored if empty on update
          services: formData.itd.services.filter(s => s.serviceName),
        }
      } else if (formData.softwareType === "dhl") {
        payload.dhlCredentials = {
          apiKey: formData.dhl.apiKey,
        }
      } else if (formData.softwareType === "tech440") {
        payload.tech440Credentials = {
        apiUrl: formData.tech440.apiUrl,
        username: formData.tech440.username,
        password: formData.tech440.password,
        apiKey: formData.tech440.apiKey,
        services: formData.tech440.services.filter(s => s.serviceName),
      }
      } else if (formData.softwareType === "m5c") {
        payload.m5cCredentials = {
          apiUrl: formData.m5c.apiUrl,
          username: formData.m5c.username,
          password: formData.m5c.password,
          accountCode: formData.m5c.accountCode,
          accessKey: formData.m5c.accessKey,
          services: formData.m5c.services.filter(s => s.serviceName && s.serviceCode),
        }
      } else if (formData.softwareType === "skynet") {
        payload.skynetCredentials = {
          apiUrl: formData.skynet.apiUrl,
          trackingApiUrl: formData.skynet.trackingApiUrl,
          trackingCompanyId: formData.skynet.trackingCompanyId,
          trackingCustomerCode: formData.skynet.trackingCustomerCode,
          originCode: formData.skynet.originCode,
          email: formData.skynet.email,
          password: formData.skynet.password, // Will be ignored if empty on update
          // API Service Code is what create_docket needs; default the display code to it
          services: formData.skynet.services
            .filter(s => s.serviceName && s.apiServiceCode)
            .map(s => ({ ...s, serviceCode: s.serviceCode || s.apiServiceCode })),
        }
      }
      
      console.log("Submitting payload:", JSON.stringify(payload, null, 2))
      
      const url = editData 
        ? `/api/vendor-integrations/${editData._id}`
        : "/api/vendor-integrations"
      
      const response = await fetch(url, {
        method: editData ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      
      const result = await response.json()
      
      if (!result.success) {
        throw new Error(result.error || "Failed to save vendor integration")
      }
      
      console.log("Save result:", result)
      
      if (onSuccess) {
        onSuccess(result.data)
      }
      
      // Reset form if not editing
      if (!editData) {
        setFormData({
          vendorName: "",
          vendorCode: "",
          softwareType: "xpression",
          description: "",
          xpression: {
            apiUrl: "http://courierjourney.xpresion.in/api/v1/Awbentry/Awbentry",
            trackingUrl: "http://courierjourney.xpresion.in/api/v1/Tracking/Tracking",
            userId: "",
            password: "",
            customerCode: "",
            originName: "BOM",
            services: [{ serviceName: "", vendorCode: "", productCode: "SPX" }],
          },
          itd: {
            apiUrl: "https://online.expressimpex.com/docket_api",
            trackingApiUrl: "",
            trackingCompanyId: "",
            trackingCustomerCode: "",
            companyId: "",
            email: "",
            password: "",
            services: [...DEFAULT_ITD_SERVICES],
          },
          tech440: {
            apiUrl: "https://transitpl.com/api",
            username: "",
            password: "",
            apiKey: "",
            services: [{ serviceName: "Express", serviceCode: "TP05", packageCode: "NDX" }],
          },
          dhl: {
            apiKey: "",
          },
          m5c: {
            apiUrl: "http://apiv2.m5clogs.com",
            username: "",
            password: "",
            accountCode: "",
            accessKey: "",
            services: [{ serviceName: "M5C Express", serviceCode: "", goodsDesc: "NDox", thirdPartyLabel: false }],
          },
          skynet: { ...DEFAULT_SKYNET, services: [{ ...EMPTY_SKYNET_SERVICE }] },
        })
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-bold text-gray-800">
        {editData ? "Edit Vendor Integration" : "Add New Vendor Integration"}
      </h2>
      
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md text-red-600">
          {error}
        </div>
      )}
      
      {/* Basic Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Vendor Name *
          </label>
          <input
            type="text"
            name="vendorName"
            value={formData.vendorName}
            onChange={handleInputChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Courier Journey Express"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Vendor Code *
          </label>
          <input
            type="text"
            name="vendorCode"
            value={formData.vendorCode}
            onChange={handleInputChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase"
            placeholder="e.g., CJE001"
          />
        </div>
      </div>
      
      {/* Software Type Selection - Disabled when editing */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Software Type *
        </label>
        <div className="flex gap-4">
          <label className="flex items-center">
            <input
              type="radio"
              name="softwareType"
              value="xpression"
              checked={formData.softwareType === "xpression"}
              onChange={handleInputChange}
              disabled={!!editData}
              className="mr-2"
            />
            <span className="text-sm">Xpression Software</span>
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              name="softwareType"
              value="itd"
              checked={formData.softwareType === "itd"}
              onChange={handleInputChange}
              disabled={!!editData}
              className="mr-2"
            />
            <span className="text-sm">ITD Software (Express Impex)</span>
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              name="softwareType"
              value="tech440"
              checked={formData.softwareType === "tech440"}
              onChange={handleInputChange}
              disabled={!!editData}
              className="mr-2"
            />
            <span className="text-sm">Tech440</span>
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              name="softwareType"
              value="dhl"
              checked={formData.softwareType === "dhl"}
              onChange={handleInputChange}
              disabled={!!editData}
              className="mr-2"
            />
            <span className="text-sm">DHL Express</span>
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              name="softwareType"
              value="m5c"
              checked={formData.softwareType === "m5c"}
              onChange={handleInputChange}
              disabled={!!editData}
              className="mr-2"
            />
            <span className="text-sm">M5C</span>
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              name="softwareType"
              value="skynet"
              checked={formData.softwareType === "skynet"}
              onChange={handleInputChange}
              disabled={!!editData}
              className="mr-2"
            />
            <span className="text-sm">SkyNet</span>
          </label>
        </div>
        {editData && (
          <p className="text-xs text-gray-500 mt-1">Software type cannot be changed after creation</p>
        )}
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleInputChange}
          rows={2}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Optional description..."
        />
      </div>
      
      {/* Xpression Credentials */}
      {formData.softwareType === "xpression" && (
        <div className="space-y-4 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-semibold text-blue-800">Xpression Credentials</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                API URL *
              </label>
              <input
                type="url"
                value={formData.xpression.apiUrl}
                onChange={(e) => handleCredentialChange("xpression", "apiUrl", e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tracking URL
              </label>
              <input
                type="url"
                value={formData.xpression.trackingUrl}
                onChange={(e) => handleCredentialChange("xpression", "trackingUrl", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                User ID *
              </label>
              <input
                type="text"
                value={formData.xpression.userId}
                onChange={(e) => handleCredentialChange("xpression", "userId", e.target.value)}
                required={!editData}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., CJEH065"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password {editData ? "(leave blank to keep existing)" : "*"}
              </label>
              <input
                type="password"
                value={formData.xpression.password}
                onChange={(e) => handleCredentialChange("xpression", "password", e.target.value)}
                required={!editData}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder={editData ? "(unchanged)" : "Enter password"}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Customer Code *
              </label>
              <input
                type="text"
                value={formData.xpression.customerCode}
                onChange={(e) => handleCredentialChange("xpression", "customerCode", e.target.value)}
                required={!editData}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., CJEH065"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Origin Name
              </label>
              <input
                type="text"
                value={formData.xpression.originName}
                onChange={(e) => handleCredentialChange("xpression", "originName", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., BOM"
              />
            </div>
          </div>
          
          {/* Xpression Services */}
          <div className="mt-4">
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Services
              </label>
              <button
                type="button"
                onClick={addXpressionService}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                + Add Service
              </button>
            </div>
            
            {formData.xpression.services.map((service, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={service.serviceName}
                  onChange={(e) => handleXpressionServiceChange(index, "serviceName", e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Service Name"
                />
                <input
                  type="text"
                  value={service.vendorCode}
                  onChange={(e) => handleXpressionServiceChange(index, "vendorCode", e.target.value)}
                  className="w-24 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Vendor"
                />
                <input
                  type="text"
                  value={service.productCode}
                  onChange={(e) => handleXpressionServiceChange(index, "productCode", e.target.value)}
                  className="w-24 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Product"
                />
                {formData.xpression.services.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeXpressionService(index)}
                    className="px-3 py-2 text-red-600 hover:text-red-800"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* ITD Credentials */}
      {formData.softwareType === "itd" && (
        <div className="space-y-4 p-4 bg-green-50 rounded-lg">
          <h3 className="font-semibold text-green-800">ITD Software Credentials</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                API URL *
              </label>
              <input
                type="url"
                value={formData.itd.apiUrl}
                onChange={(e) => handleCredentialChange("itd", "apiUrl", e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Company ID *
              </label>
              <input
                type="number"
                value={formData.itd.companyId}
                onChange={(e) => handleCredentialChange("itd", "companyId", e.target.value)}
                required={!editData}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="e.g., 7"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email *
              </label>
              <input
                type="text"
                value={formData.itd.email}
                onChange={(e) => handleCredentialChange("itd", "email", e.target.value)}
                required={!editData}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="e.g., USER@EI.COM"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password {editData ? "(leave blank to keep existing)" : "*"}
              </label>
              <input
                type="password"
                value={formData.itd.password}
                onChange={(e) => handleCredentialChange("itd", "password", e.target.value)}
                required={!editData}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder={editData ? "(unchanged)" : "Enter password"}
              />
            </div>
          </div>
          
          {/* ITD Tracking Configuration */}
          <div className="pt-4 border-t border-green-200">
            <h4 className="text-sm font-medium text-green-800 mb-3">
              📍 Tracking API Configuration
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tracking API URL
                </label>
                <input
                  type="url"
                  value={formData.itd.trackingApiUrl}
                  onChange={(e) => handleCredentialChange("itd", "trackingApiUrl", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="e.g., http://admin.expressimpex.com/api/tracking_api"
                />
                <p className="text-xs text-gray-500 mt-1">Base URL for tracking API</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tracking Company ID
                </label>
                <input
                  type="number"
                  value={formData.itd.trackingCompanyId}
                  onChange={(e) => handleCredentialChange("itd", "trackingCompanyId", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="e.g., 32"
                />
                <p className="text-xs text-gray-500 mt-1">api_company_id parameter</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tracking Customer Code
                </label>
                <input
                  type="text"
                  value={formData.itd.trackingCustomerCode}
                  onChange={(e) => handleCredentialChange("itd", "trackingCustomerCode", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="e.g., T002"
                />
                <p className="text-xs text-gray-500 mt-1">customer_code parameter</p>
              </div>
            </div>
          </div>
          
          {/* ITD Services */}
          <div className="mt-4">
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Services
              </label>
              <button
                type="button"
                onClick={addITDService}
                className="text-sm text-green-600 hover:text-green-800"
              >
                + Add Service
              </button>
            </div>
            
            <div className="space-y-2">
              {formData.itd.services.map((service, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    value={service.serviceName}
                    onChange={(e) => handleITDServiceChange(index, "serviceName", e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="Service Name"
                  />
                  <input
                    type="text"
                    value={service.serviceCode}
                    onChange={(e) => handleITDServiceChange(index, "serviceCode", e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="Service Code"
                  />
                  <input
                    type="text"
                    value={service.apiServiceCode}
                    onChange={(e) => handleITDServiceChange(index, "apiServiceCode", e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="API Service Code"
                  />
                  {formData.itd.services.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeITDService(index)}
                      className="px-3 py-2 text-red-600 hover:text-red-800"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SkyNet (Skylink) Credentials */}
      {formData.softwareType === "skynet" && (
        <div className="space-y-4 p-4 bg-teal-50 rounded-lg">
          <h3 className="font-semibold text-teal-800">SkyNet (Skylink) Credentials</h3>
          <p className="text-xs text-teal-700">
            Used to create dockets and labels via Skylink&apos;s docket API (bearer token from email + password).
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Label API URL *
              </label>
              <input
                type="url"
                value={formData.skynet.apiUrl}
                onChange={(e) => handleCredentialChange("skynet", "apiUrl", e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <p className="text-xs text-gray-500 mt-1">/get_token and /create_docket are called under this URL</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Origin Code *
              </label>
              <input
                type="text"
                value={formData.skynet.originCode}
                onChange={(e) => handleCredentialChange("skynet", "originCode", e.target.value.toUpperCase())}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 uppercase"
                placeholder="BOM"
              />
              <p className="text-xs text-gray-500 mt-1">Sent as origin_code (your SkyNet origin hub)</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email *
              </label>
              <input
                type="text"
                value={formData.skynet.email}
                onChange={(e) => handleCredentialChange("skynet", "email", e.target.value)}
                required={!editData}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
                placeholder="Skylink login email"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password {editData ? "(leave blank to keep existing)" : "*"}
              </label>
              <input
                type="password"
                value={formData.skynet.password}
                onChange={(e) => handleCredentialChange("skynet", "password", e.target.value)}
                required={!editData}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
                placeholder={editData ? "(unchanged)" : "Enter password"}
              />
            </div>
          </div>

          {/* SkyNet Tracking Configuration */}
          <div className="pt-4 border-t border-teal-200">
            <h4 className="text-sm font-medium text-teal-800 mb-3">
              📍 Tracking API Configuration
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tracking API URL
                </label>
                <input
                  type="url"
                  value={formData.skynet.trackingApiUrl}
                  onChange={(e) => handleCredentialChange("skynet", "trackingApiUrl", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
                <p className="text-xs text-gray-500 mt-1">/get_tracking_data is called under this URL</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tracking Company ID
                </label>
                <input
                  type="number"
                  value={formData.skynet.trackingCompanyId}
                  onChange={(e) => handleCredentialChange("skynet", "trackingCompanyId", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="3"
                />
                <p className="text-xs text-gray-500 mt-1">api_company_id parameter</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Customer Code
                </label>
                <input
                  type="text"
                  value={formData.skynet.trackingCustomerCode}
                  onChange={(e) => handleCredentialChange("skynet", "trackingCustomerCode", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="e.g., T001"
                />
                <p className="text-xs text-gray-500 mt-1">
                  customer_code parameter. If blank, SkyNet&apos;s public tracking is used.
                </p>
              </div>
            </div>
          </div>

          {/* SkyNet Services */}
          <div className="mt-4">
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Services
              </label>
              <button
                type="button"
                onClick={addSkyNetService}
                className="text-sm text-teal-600 hover:text-teal-800"
              >
                + Add Service
              </button>
            </div>
            <p className="text-xs text-gray-500 mb-2">
              API Service Code is sent as api_service_code; API Vendor Code (optional) as api_vendor_code.
            </p>

            <div className="space-y-2">
              {formData.skynet.services.map((service, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    value={service.serviceName}
                    onChange={(e) => handleSkyNetServiceChange(index, "serviceName", e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
                    placeholder="Service Name"
                  />
                  <input
                    type="text"
                    value={service.apiServiceCode}
                    onChange={(e) => handleSkyNetServiceChange(index, "apiServiceCode", e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
                    placeholder="API Service Code"
                  />
                  <input
                    type="text"
                    value={service.vendorCode}
                    onChange={(e) => handleSkyNetServiceChange(index, "vendorCode", e.target.value)}
                    className="w-40 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500"
                    placeholder="API Vendor Code"
                  />
                  {formData.skynet.services.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSkyNetService(index)}
                      className="px-3 py-2 text-red-600 hover:text-red-800"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {formData.softwareType === "dhl" && (
        <div className="space-y-4 p-4 bg-red-50 rounded-lg">
          <h3 className="font-semibold text-red-800 flex items-center gap-2">
             DHL Express Credentials
          </h3>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              DHL API Key *
            </label>
            <input
              type="password" // Use password to mask key visually
              value={formData?.dhl?.apiKey}
              onChange={(e) => handleCredentialChange("dhl", "apiKey", e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
              placeholder="Enter your DHL API Key"
            />
            <p className="text-xs text-gray-500 mt-1">
              Requires access to the DHL Express Tracking API (api-eu.dhl.com)
            </p>
          </div>
        </div>
      )}

      {formData.softwareType === "tech440" && (
        <div className="space-y-4 p-4 bg-purple-50 rounded-lg">
          <h3 className="font-semibold text-purple-800">Tech440 Credentials</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">API URL *</label>
              <input
                type="url"
                value={formData.tech440.apiUrl}
                onChange={(e) => handleCredentialChange("tech440", "apiUrl", e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">JSON API Key *</label>
              <input
                type="text"
                value={formData.tech440.apiKey}
                onChange={(e) => handleCredentialChange("tech440", "apiKey", e.target.value)}
                required={!editData}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="e.g. 2f5fb3f865"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Username *</label>
              <input
                type="text"
                value={formData.tech440.username}
                onChange={(e) => handleCredentialChange("tech440", "username", e.target.value)}
                required={!editData}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                value={formData.tech440.password}
                onChange={(e) => handleCredentialChange("tech440", "password", e.target.value)}
                required={!editData}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder={editData ? "(unchanged)" : "Enter password"}
              />
            </div>
          </div>
          
          {/* Services */}
          <div className="mt-4">
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-700">Services</label>
              <button type="button" onClick={addTech440Service} className="text-sm text-purple-600 hover:text-purple-800">+ Add Service</button>
            </div>
            {formData.tech440.services.map((service, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={service.serviceName}
                  onChange={(e) => handleTech440ServiceChange(index, "serviceName", e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="Name"
                />
                <input
                  type="text"
                  value={service.serviceCode}
                  onChange={(e) => handleTech440ServiceChange(index, "serviceCode", e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="Service Code (TP05)"
                />
                <select
                  value={service.packageCode}
                  onChange={(e) => handleTech440ServiceChange(index, "packageCode", e.target.value)}
                  className="w-24 px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="NDX">NDX</option>
                  <option value="DOC">DOC</option>
                </select>
                <button type="button" onClick={() => removeTech440Service(index)} className="px-3 text-red-600">✕</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {formData.softwareType === "m5c" && (
        <div className="space-y-4 p-4 bg-cyan-50 rounded-lg">
          <h3 className="font-semibold text-cyan-800">M5C Credentials</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">API URL *</label>
              <input
                type="url"
                value={formData.m5c.apiUrl}
                onChange={(e) => handleCredentialChange("m5c", "apiUrl", e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Account Code *</label>
              <input
                type="text"
                value={formData.m5c.accountCode}
                onChange={(e) => handleCredentialChange("m5c", "accountCode", e.target.value)}
                required={!editData}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="e.g. TEST"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Username *</label>
              <input
                type="text"
                value={formData.m5c.username}
                onChange={(e) => handleCredentialChange("m5c", "username", e.target.value)}
                required={!editData}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password {editData ? "(leave blank to keep existing)" : "*"}
              </label>
              <input
                type="password"
                value={formData.m5c.password}
                onChange={(e) => handleCredentialChange("m5c", "password", e.target.value)}
                required={!editData}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder={editData ? "(unchanged)" : "Enter password"}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tracking Access Key</label>
              <input
                type="text"
                value={formData.m5c.accessKey}
                onChange={(e) => handleCredentialChange("m5c", "accessKey", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
          </div>

          <div className="mt-4">
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-700">Services</label>
              <button type="button" onClick={addM5CService} className="text-sm text-cyan-700 hover:text-cyan-900">+ Add Service</button>
            </div>
            {formData.m5c.services.map((service, index) => (
              <div key={index} className="flex flex-wrap gap-2 mb-2">
                <input
                  type="text"
                  value={service.serviceName}
                  onChange={(e) => handleM5CServiceChange(index, "serviceName", e.target.value)}
                  className="flex-1 min-w-40 px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="Service Name"
                />
                <input
                  type="text"
                  value={service.serviceCode}
                  onChange={(e) => handleM5CServiceChange(index, "serviceCode", e.target.value)}
                  className="w-32 px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="Code"
                  maxLength={4}
                />
                <select
                  value={service.goodsDesc || "NDox"}
                  onChange={(e) => handleM5CServiceChange(index, "goodsDesc", e.target.value)}
                  className="w-28 px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="NDox">NDox</option>
                  <option value="Dox">Dox</option>
                </select>
                <label className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-md text-sm">
                  <input
                    type="checkbox"
                    checked={!!service.thirdPartyLabel}
                    onChange={(e) => handleM5CServiceChange(index, "thirdPartyLabel", e.target.checked)}
                  />
                  Third Party Label
                </label>
                <button type="button" onClick={() => removeM5CService(index)} className="px-3 text-red-600">X</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {formData.softwareType === "skynet" && (
        <div className="space-y-2 p-4 bg-teal-50 rounded-lg">
          <h3 className="font-semibold text-teal-800">SkyNet</h3>
          <p className="text-sm text-gray-600">
            No credentials required — tracking uses SkyNet's public Skylink
            tracking API (skynetww.com) directly, keyed off the AWB number.
          </p>
        </div>
      )}

      {/* Form Actions */}
      <div className="flex justify-end gap-3 pt-4 border-t">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-gray-600 bg-gray-100 rounded-md hover:bg-gray-200"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Saving..." : (editData ? "Update Vendor" : "Add Vendor")}
        </button>
      </div>
    </form>
  )
}
