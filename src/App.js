import React, { useState, useEffect } from "react";
import "./App.css";

const BOOKING_API = "http://localhost:8080/api/bookings";
const AUTH_API = "http://localhost:8080/api/auth";

const INITIAL_SERVICERS = [
  {
    id: "srv-1",
    name: "Karthik",
    skill: "AC Repair",
    experience: "5 Years",
    availFrom: "09:00",
    availTo: "18:00",
  },
  {
    id: "srv-2",
    name: "Arun",
    skill: "AC Repair",
    experience: "3 Years",
    availFrom: "10:00",
    availTo: "20:00",
  },
  {
    id: "srv-3",
    name: "Vignesh",
    skill: "Electrician",
    experience: "4 Years",
    availFrom: "09:00",
    availTo: "17:00",
  },
  {
    id: "srv-4",
    name: "Suresh",
    skill: "Plumber",
    experience: "6 Years",
    availFrom: "08:00",
    availTo: "18:00",
  },
  {
    id: "srv-5",
    name: "Deepa",
    skill: "Cleaning",
    experience: "4 Years",
    availFrom: "09:00",
    availTo: "16:00",
  },
];

const INITIAL_SERVICES = [
  {
    id: 1,
    category: "AC Repair",
    title: "AC Gas Refill & Servicing",
    description:
      "Complete split/window AC cooling check, indoor coil jet wash & refrigerant gas top-up. Final bill depends on gas level needed.",
    minCost: 600,
    maxCost: 1800,
    duration: "60 mins",
    servicerName: "Karthik",
  },
  {
    id: 2,
    category: "Electrician",
    title: "Switchboard & Wiring Fix",
    description:
      "Faulty switch replacement, MCB tripping inspection, and fan regulator repair. Spare switches/wires billed as per actual usage.",
    minCost: 250,
    maxCost: 850,
    duration: "45 mins",
    servicerName: "Vignesh",
  },
  {
    id: 3,
    category: "Plumber",
    title: "Tap & Pipe Leakage Repair",
    description:
      "Bathroom/kitchen tap washer replacement, concealed pipe leak check, and washbasin block clearance.",
    minCost: 200,
    maxCost: 700,
    duration: "30 mins",
    servicerName: "Suresh",
  },
  {
    id: 4,
    category: "Cleaning",
    title: "Full Home Deep Cleaning",
    description:
      "Machine floor scrubbing, bathroom acid-free sanitization, and kitchen chimney/tile degreasing.",
    minCost: 1500,
    maxCost: 3000,
    duration: "4 hours",
    servicerName: "Deepa",
  },
];

const MASTER_SLOTS = [
  { label: "08:00 AM - 10:00 AM", start: 8, end: 10 },
  { label: "10:00 AM - 12:00 PM", start: 10, end: 12 },
  { label: "12:30 PM - 02:30 PM", start: 12.5, end: 14.5 },
  { label: "03:00 PM - 05:00 PM", start: 15, end: 17 },
  { label: "05:30 PM - 07:30 PM", start: 17.5, end: 19.5 },
  { label: "07:30 PM - 09:00 PM", start: 19.5, end: 21 },
];

const parseHour = (timeStr) => {
  if (!timeStr) return 9;
  const [h, m] = timeStr.split(":").map(Number);
  return h + (m || 0) / 60;
};

const formatTime12 = (timeStr) => {
  if (!timeStr) return "";
  const [h, m] = timeStr.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const hr12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(hr12).padStart(2, "0")}:${String(m || 0).padStart(2, "0")} ${ampm}`;
};

function App() {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("fixitpro_user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [servicersList, setServicersList] = useState(() => {
    const saved = localStorage.getItem("fixitpro_servicers");
    return saved ? JSON.parse(saved) : INITIAL_SERVICERS;
  });

  const [services, setServices] = useState(() => {
    const savedServices = localStorage.getItem("fixitpro_services");
    return savedServices ? JSON.parse(savedServices) : INITIAL_SERVICES;
  });

  // Auth Form States
  const [isSignup, setIsSignup] = useState(false);
  const [authRole, setAuthRole] = useState("client");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authPhone, setAuthPhone] = useState("");
  const [authAltPhone, setAuthAltPhone] = useState("");
  const [authAddress, setAuthAddress] = useState("");

  // OTP Verification States
  const [otpChannel, setOtpChannel] = useState("email");
  const [otpSent, setOtpSent] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [enteredOtp, setEnteredOtp] = useState("");
  const [fallbackOtp, setFallbackOtp] = useState("");
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [otpStatusMsg, setOtpStatusMsg] = useState("");

  // Servicer Registration & Availability Window States
  const [authSkill, setAuthSkill] = useState("Electrician");
  const [authExperience, setAuthExperience] = useState("");
  const [authServiceArea, setAuthServiceArea] = useState("");
  const [authAvailFrom, setAuthAvailFrom] = useState("09:00");
  const [authAvailTo, setAuthAvailTo] = useState("18:00");
  const [skillProofPreview, setSkillProofPreview] = useState("");
  const [skillProofName, setSkillProofName] = useState("");

  // Servicer Add New Service (With Estimated Cost Range + Description)
  const [newSvcTitle, setNewSvcTitle] = useState("");
  const [newSvcCategory, setNewSvcCategory] = useState("Electrician");
  const [newSvcDesc, setNewSvcDesc] = useState("");
  const [newSvcMinCost, setNewSvcMinCost] = useState("");
  const [newSvcMaxCost, setNewSvcMaxCost] = useState("");
  const [newSvcDuration, setNewSvcDuration] = useState("45 mins");

  // Navigation & Bookings State
  const [activeTab, setActiveTab] = useState(() => {
    const savedUser = localStorage.getItem("fixitpro_user");
    if (savedUser) {
      return JSON.parse(savedUser).role === "servicer" ? "workspace" : "services";
    }
    return "services";
  });
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [bookings, setBookings] = useState(() => {
    const saved = localStorage.getItem("fixitpro_bookings");
    return saved ? JSON.parse(saved) : [];
  });

  // Client Booking Modal State
  const [selectedService, setSelectedService] = useState(null);
  const [chosenServicerName, setChosenServicerName] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [altPhone, setAltPhone] = useState("");
  const [address, setAddress] = useState("");
  const [bookingDate, setBookingDate] = useState(() => {
    return new Date().toISOString().split("T")[0];
  });
  const [timeSlot, setTimeSlot] = useState("");
  const [issueNotes, setIssueNotes] = useState("");

  // Servicer Post-Work Billing Modal State
  const [billingBooking, setBillingBooking] = useState(null);
  const [serviceChargeInput, setServiceChargeInput] = useState("");
  const [materialsList, setMaterialsList] = useState([]);
  const [itemName, setItemName] = useState("");
  const [itemCost, setItemCost] = useState("");
  const [workSummary, setWorkSummary] = useState("");

  const [profileSavedMsg, setProfileSavedMsg] = useState("");

  const syncBookings = (updated) => {
    setBookings(updated);
    localStorage.setItem("fixitpro_bookings", JSON.stringify(updated));
  };

  useEffect(() => {
    const loadBookings = async () => {
      try {
        const res = await fetch(BOOKING_API);
        if (res.ok) {
          const data = await res.json();
          if (data && data.length > 0) {
            setBookings(data);
            localStorage.setItem("fixitpro_bookings", JSON.stringify(data));
          }
        }
      } catch (err) {}
    };
    loadBookings();
  }, []);

  // OTP Functions
  const handleSendOtp = async () => {
    const targetValue = otpChannel === "email" ? authEmail : authPhone;
    if (!targetValue) {
      alert(
        otpChannel === "email"
          ? "First un Email address enter pannu macha!"
          : "First un Mobile number enter pannu macha!"
      );
      return;
    }

    setOtpLoading(true);
    setOtpStatusMsg("");
    setIsOtpVerified(false);

    try {
      const res = await fetch(`${AUTH_API}/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: otpChannel === "email" ? authEmail : "",
          phone: otpChannel === "mobile" ? authPhone : "",
        }),
      });
      const data = await res.json();
      setOtpSent(true);
      setOtpStatusMsg(data.message);
      if (data.demoOtp) setFallbackOtp(data.demoOtp);
    } catch (err) {
      const localOtp = Math.floor(1000 + Math.random() * 9000).toString();
      setFallbackOtp(localOtp);
      setOtpSent(true);
      setOtpStatusMsg(`Demo OTP generated: ${localOtp}`);
    }
    setOtpLoading(false);
  };

  const handleVerifyOtp = async () => {
    const targetValue = otpChannel === "email" ? authEmail : authPhone;
    if (!enteredOtp) return;

    try {
      const res = await fetch(`${AUTH_API}/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target: targetValue, otp: enteredOtp }),
      });
      const data = await res.json();
      if (data.success) {
        setIsOtpVerified(true);
        setOtpStatusMsg("✅ " + data.message);
        return;
      } else if (!fallbackOtp) {
        alert("❌ " + data.message);
        return;
      }
    } catch (err) {}

    if (fallbackOtp && enteredOtp === fallbackOtp) {
      setIsOtpVerified(true);
      setOtpStatusMsg("✅ OTP Verified Successfully!");
    } else {
      alert("❌ Invalid OTP!");
    }
  };

  const handleSkillProofChange = (file) => {
    if (!file) return;
    setSkillProofName(file.name);
    setSkillProofPreview(URL.createObjectURL(file));
  };

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    if (isSignup && !isOtpVerified) {
      alert("⚠️ Please verify your Email/Mobile OTP first!");
      return;
    }
    if (authRole === "servicer" && isSignup && !skillProofPreview) {
      alert("⚠️ Please upload your Skill Proof Certificate / Photo!");
      return;
    }

    const finalName = isSignup && authName ? authName : authEmail.split("@")[0];
    const baseUser = {
      name: finalName,
      email: authEmail,
      password: authPassword,
      phone: authPhone || "9876543210",
      role: authRole,
    };

    if (authRole === "client") {
      const loggedClient = {
        ...baseUser,
        altPhone: authAltPhone || "",
        address: authAddress || "12, Anna Nagar, Chennai",
      };
      localStorage.setItem("fixitpro_user", JSON.stringify(loggedClient));
      setUser(loggedClient);
      setActiveTab("services");
    } else {
      const loggedServicer = {
        ...baseUser,
        skill: authSkill || "Electrician",
        experience: authExperience || "3 Years",
        address: authServiceArea || "Anna Nagar Service Zone, Chennai",
        availFrom: authAvailFrom || "09:00",
        availTo: authAvailTo || "18:00",
        skillProofName: skillProofName || "Verified_Skill_Certificate.jpg",
        skillProofPreview: skillProofPreview,
      };
      localStorage.setItem("fixitpro_user", JSON.stringify(loggedServicer));
      setUser(loggedServicer);

      const exists = servicersList.some(
        (s) => s.name.toLowerCase() === finalName.toLowerCase()
      );
      const updatedServicers = exists
        ? servicersList.map((s) =>
            s.name.toLowerCase() === finalName.toLowerCase()
              ? {
                  ...s,
                  skill: loggedServicer.skill,
                  availFrom: loggedServicer.availFrom,
                  availTo: loggedServicer.availTo,
                }
              : s
          )
        : [
            ...servicersList,
            {
              id: `srv-${Date.now()}`,
              name: finalName,
              skill: loggedServicer.skill,
              experience: loggedServicer.experience,
              availFrom: loggedServicer.availFrom,
              availTo: loggedServicer.availTo,
            },
          ];
      setServicersList(updatedServicers);
      localStorage.setItem("fixitpro_servicers", JSON.stringify(updatedServicers));
      setActiveTab("workspace");
    }
  };

  const handleDemoLogin = (demoRole) => {
    const demoUser =
      demoRole === "client"
        ? {
            name: "Dinesh",
            email: "dineshyadhav851@gmail.com",
            password: "demo123",
            phone: "9876543210",
            altPhone: "9876501234",
            address: "45, Gandhi Street, Chennai",
            role: "client",
          }
        : {
            name: "Karthik",
            email: "servicer@fixitpro.com",
            password: "servicer123",
            phone: "9123456780",
            skill: "AC Repair",
            experience: "5 Years",
            availFrom: "09:00",
            availTo: "18:00",
            address: "FixItPro Service Hub, Chennai",
            skillProofName: "Govt_Trade_License_Verified.pdf",
            role: "servicer",
          };
    localStorage.setItem("fixitpro_user", JSON.stringify(demoUser));
    setUser(demoUser);
    setActiveTab(demoRole === "servicer" ? "workspace" : "services");
  };

  const handleLogout = () => {
    localStorage.removeItem("fixitpro_user");
    setUser(null);
    setAuthEmail("");
    setAuthPassword("");
    setIsOtpVerified(false);
    setOtpSent(false);
    setEnteredOtp("");
    setOtpStatusMsg("");
  };

  // Servicer Publishes Service with Estimated Cost Range + Description
  const handleAddService = (e) => {
    e.preventDefault();
    if (Number(newSvcMaxCost) < Number(newSvcMinCost)) {
      alert("⚠️ Max estimated cost should be greater than Min cost!");
      return;
    }

    const createdService = {
      id: Date.now(),
      category: newSvcCategory,
      title: newSvcTitle,
      description: newSvcDesc,
      minCost: Number(newSvcMinCost),
      maxCost: Number(newSvcMaxCost),
      duration: newSvcDuration,
      servicerName: user.name,
    };
    const updatedList = [createdService, ...services];
    setServices(updatedList);
    localStorage.setItem("fixitpro_services", JSON.stringify(updatedList));
    setNewSvcTitle("");
    setNewSvcDesc("");
    setNewSvcMinCost("");
    setNewSvcMaxCost("");
    alert("✅ Service published with your Estimated Cost Range & Description!");
  };

  const openBookingModal = (service) => {
    setSelectedService(service);
    setChosenServicerName(service.servicerName || "Karthik");
    setCustomerName(user?.name || "");
    setCustomerEmail(user?.email || "");
    setCustomerPhone(user?.phone || "");
    setAltPhone(user?.altPhone || "");
    setAddress(user?.address || "");
    setIssueNotes("");
    setTimeSlot("");
  };

  // Slot Locking & Working Window Logic
  const activeServicerObj =
    servicersList.find((s) => s.name === chosenServicerName) ||
    servicersList[0];

  const isSlotBookedForServicer = (servicerName, date, slotLabel) => {
    return bookings.some(
      (b) =>
        b.assignedServicer === servicerName &&
        b.bookingDate === date &&
        b.timeSlot === slotLabel &&
        b.status !== "Completed" &&
        b.status !== "Cancelled"
    );
  };

  const isSlotWithinWorkingHours = (slotObj, servicerObj) => {
    if (!servicerObj) return true;
    const fromHr = parseHour(servicerObj.availFrom);
    const toHr = parseHour(servicerObj.availTo);
    return slotObj.start >= fromHr && slotObj.end <= toHr;
  };

  const categoryServicers = selectedService
    ? servicersList.filter(
        (s) =>
          s.skill === selectedService.category ||
          s.name === selectedService.servicerName
      )
    : [];

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    if (!timeSlot) {
      alert("⚠️ Please select an available time slot!");
      return;
    }

    if (isSlotBookedForServicer(chosenServicerName, bookingDate, timeSlot)) {
      alert(
        `🔒 ${chosenServicerName} is already booked on ${bookingDate} (${timeSlot})! Please wait or choose another servicer.`
      );
      return;
    }

    const newBooking = {
      id: Date.now(),
      serviceTitle: selectedService.title,
      category: selectedService.category,
      estimatedRange: `₹${selectedService.minCost} – ₹${selectedService.maxCost}`,
      assignedServicer: chosenServicerName,
      customerName,
      customerEmail,
      customerPhone,
      altPhone,
      address,
      bookingDate,
      timeSlot,
      issueNotes,
      status: "Pending",
      serviceCharge: 0,
      materials: [],
      price: 0,
    };

    try {
      const res = await fetch(BOOKING_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newBooking),
      });
      if (res.ok) {
        const saved = await res.json();
        syncBookings([{ ...newBooking, id: saved.id }, ...bookings]);
      } else {
        syncBookings([newBooking, ...bookings]);
      }
    } catch (err) {
      syncBookings([newBooking, ...bookings]);
    }

    setSelectedService(null);
    setTimeSlot("");
    setActiveTab("bookings");
  };

  const handleStatusChange = async (id, newStatus) => {
    const updated = bookings.map((b) =>
      b.id === id ? { ...b, status: newStatus } : b
    );
    syncBookings(updated);
    try {
      await fetch(`${BOOKING_API}/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
    } catch (err) {}
  };

  const handleProofUpload = async (id, file) => {
    if (!file) return;
    const localUrl = URL.createObjectURL(file);
    const updated = bookings.map((b) =>
      b.id === id ? { ...b, proofImageUrl: localUrl } : b
    );
    syncBookings(updated);

    const formData = new FormData();
    formData.append("file", file);
    try {
      await fetch(`${BOOKING_API}/${id}/upload-proof`, {
        method: "POST",
        body: formData,
      });
    } catch (err) {}
  };

  // Servicer Post-Work Actual Billing & Parts
  const openBillingModal = (booking) => {
    setBillingBooking(booking);
    setServiceChargeInput(booking.serviceCharge || "");
    setMaterialsList(booking.materials || []);
    setWorkSummary(booking.workSummary || "");
    setItemName("");
    setItemCost("");
  };

  const handleAddMaterial = () => {
    if (!itemName.trim() || !itemCost) return;
    setMaterialsList([
      ...materialsList,
      { id: Date.now(), name: itemName.trim(), cost: Number(itemCost) },
    ]);
    setItemName("");
    setItemCost("");
  };

  const handleRemoveMaterial = (matId) => {
    setMaterialsList(materialsList.filter((m) => m.id !== matId));
  };

  const materialsTotal = materialsList.reduce((sum, m) => sum + m.cost, 0);
  const grandTotalBill = Number(serviceChargeInput || 0) + materialsTotal;

  const handleSaveFinalBill = async (e) => {
    e.preventDefault();
    const updated = bookings.map((b) =>
      b.id === billingBooking.id
        ? {
            ...b,
            status: "Completed",
            serviceCharge: Number(serviceChargeInput || 0),
            materials: materialsList,
            workSummary,
            price: grandTotalBill,
          }
        : b
    );
    syncBookings(updated);

    try {
      await fetch(`${BOOKING_API}/${billingBooking.id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Completed" }),
      });
    } catch (err) {}

    setBillingBooking(null);
  };

  const handleRating = async (id, star) => {
    const updated = bookings.map((b) =>
      b.id === id ? { ...b, rating: star } : b
    );
    syncBookings(updated);
    try {
      await fetch(`${BOOKING_API}/${id}/rating`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating: star }),
      });
    } catch (err) {}
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    localStorage.setItem("fixitpro_user", JSON.stringify(user));

    if (user.role === "servicer") {
      const updatedServicers = servicersList.map((s) =>
        s.name.toLowerCase() === user.name.toLowerCase()
          ? {
              ...s,
              skill: user.skill,
              availFrom: user.availFrom || "09:00",
              availTo: user.availTo || "18:00",
            }
          : s
      );
      setServicersList(updatedServicers);
      localStorage.setItem("fixitpro_servicers", JSON.stringify(updatedServicers));
    }

    setProfileSavedMsg("✅ Profile & Availability Hours saved!");
    setTimeout(() => setProfileSavedMsg(""), 3000);
  };

  // ================= 1. LOGIN / REGISTER SCREEN =================
  if (!user) {
    return (
      <div className="auth-wrapper">
        <div className="auth-card">
          <div className="auth-brand">
            <h1>
              FixIt<span>Pro</span>
            </h1>
            <p>
              {isSignup
                ? authRole === "client"
                  ? "Register Client Account with Email/Mobile OTP"
                  : "Register Partner (OTP + Skill Proof + Working Hours)"
                : "Sign in to your FixItPro account"}
            </p>
          </div>

          <div className="auth-role-tabs">
            <button
              type="button"
              className={authRole === "client" ? "active" : ""}
              onClick={() => setAuthRole("client")}
            >
              👤 Client
            </button>
            <button
              type="button"
              className={authRole === "servicer" ? "active" : ""}
              onClick={() => setAuthRole("servicer")}
            >
              🛠️ Servicer
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="booking-form">
            {isSignup && (
              <div>
                <label>
                  {authRole === "client" ? "Full Name" : "Partner / Technician Name"}
                </label>
                <input
                  type="text"
                  required
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="Enter your name"
                />
              </div>
            )}

            <div>
              <label>Email Address</label>
              <input
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="you@gmail.com"
              />
            </div>

            <div>
              <label>Password</label>
              <input
                type="password"
                required
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            {isSignup && (
              <div>
                <label>Primary Mobile Number</label>
                <input
                  type="tel"
                  required
                  value={authPhone}
                  onChange={(e) => setAuthPhone(e.target.value)}
                  placeholder="9876543210"
                />
              </div>
            )}

            {isSignup && (
              <div
                style={{
                  padding: "12px",
                  borderRadius: "12px",
                  border: "1px dashed #64748b",
                }}
              >
                <label style={{ marginBottom: "8px" }}>
                  Verify Account via OTP:
                </label>
                <div style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
                  <button
                    type="button"
                    className={`filter-btn ${otpChannel === "email" ? "active" : ""}`}
                    onClick={() => {
                      setOtpChannel("email");
                      setOtpSent(false);
                      setIsOtpVerified(false);
                    }}
                    style={{ flex: 1, padding: "7px" }}
                  >
                    📧 Email OTP
                  </button>
                  <button
                    type="button"
                    className={`filter-btn ${otpChannel === "mobile" ? "active" : ""}`}
                    onClick={() => {
                      setOtpChannel("mobile");
                      setOtpSent(false);
                      setIsOtpVerified(false);
                    }}
                    style={{ flex: 1, padding: "7px" }}
                  >
                    📱 Mobile OTP
                  </button>
                </div>

                {!isOtpVerified ? (
                  <>
                    <button
                      type="button"
                      className="book-btn"
                      onClick={handleSendOtp}
                      disabled={otpLoading}
                      style={{ width: "100%", marginBottom: "8px" }}
                    >
                      {otpLoading
                        ? "Sending OTP..."
                        : `Send OTP to ${
                            otpChannel === "email" ? "Gmail Inbox" : "Mobile"
                          }`}
                    </button>

                    {otpSent && (
                      <div style={{ display: "flex", gap: "8px" }}>
                        <input
                          type="text"
                          maxLength="4"
                          value={enteredOtp}
                          onChange={(e) => setEnteredOtp(e.target.value)}
                          placeholder="4-digit OTP"
                        />
                        <button
                          type="button"
                          className="confirm-btn"
                          onClick={handleVerifyOtp}
                          style={{ width: "auto", padding: "0 16px" }}
                        >
                          Verify
                        </button>
                      </div>
                    )}
                  </>
                ) : null}

                {otpStatusMsg && (
                  <p
                    style={{
                      fontSize: "12.5px",
                      fontWeight: 700,
                      marginTop: "6px",
                      color: isOtpVerified ? "#10b981" : "#f59e0b",
                    }}
                  >
                    {otpStatusMsg}
                  </p>
                )}
              </div>
            )}

            {isSignup && authRole === "client" && (
              <>
                <div>
                  <label>Additional Phone Number (Optional)</label>
                  <input
                    type="tel"
                    value={authAltPhone}
                    onChange={(e) => setAuthAltPhone(e.target.value)}
                    placeholder="Backup contact number"
                  />
                </div>
                <div>
                  <label>Home Address</label>
                  <textarea
                    rows="2"
                    required
                    value={authAddress}
                    onChange={(e) => setAuthAddress(e.target.value)}
                    placeholder="Door No, Street, City"
                  />
                </div>
              </>
            )}

            {isSignup && authRole === "servicer" && (
              <>
                <div>
                  <label>Service Skill</label>
                  <select
                    className="status-select"
                    style={{ width: "100%", padding: "11px" }}
                    value={authSkill}
                    onChange={(e) => setAuthSkill(e.target.value)}
                  >
                    <option value="Electrician">⚡ Electrician</option>
                    <option value="Plumber">🚰 Plumber</option>
                    <option value="AC Repair">❄️ AC Repair</option>
                    <option value="Cleaning">🧹 Deep Cleaning</option>
                  </select>
                </div>

                <div>
                  <label>Daily Working Availability (From — To) *</label>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                    <div>
                      <small style={{ color: "#94a3b8" }}>From Time</small>
                      <input
                        type="time"
                        required
                        value={authAvailFrom}
                        onChange={(e) => setAuthAvailFrom(e.target.value)}
                      />
                    </div>
                    <div>
                      <small style={{ color: "#94a3b8" }}>To Time</small>
                      <input
                        type="time"
                        required
                        value={authAvailTo}
                        onChange={(e) => setAuthAvailTo(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label>Work Experience</label>
                  <input
                    type="text"
                    required
                    value={authExperience}
                    onChange={(e) => setAuthExperience(e.target.value)}
                    placeholder="e.g., 4 Years"
                  />
                </div>
                <div>
                  <label>Service Zone / City</label>
                  <input
                    type="text"
                    required
                    value={authServiceArea}
                    onChange={(e) => setAuthServiceArea(e.target.value)}
                    placeholder="e.g., Anna Nagar, Chennai"
                  />
                </div>
                <div>
                  <label>Upload Skill Proof (Certificate / Work Photo) *</label>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    required
                    onChange={(e) => handleSkillProofChange(e.target.files[0])}
                  />
                </div>
              </>
            )}

            <button type="submit" className="confirm-btn">
              {isSignup
                ? authRole === "client"
                  ? "Create Client Account"
                  : "Verify & Register Partner"
                : `Sign In as ${authRole === "client" ? "Client" : "Servicer"}`}
            </button>
          </form>

          <div className="demo-login-box">
            <p>Instant Demo Access:</p>
            <div className="demo-btns">
              <button type="button" onClick={() => handleDemoLogin("client")}>
                Demo Client
              </button>
              <button type="button" onClick={() => handleDemoLogin("servicer")}>
                Demo Servicer
              </button>
            </div>
          </div>

          <p className="auth-switch-text">
            {isSignup ? "Already have an account?" : "New to FixItPro?"}{" "}
            <span onClick={() => setIsSignup(!isSignup)}>
              {isSignup ? "Sign In" : "Create Account"}
            </span>
          </p>
        </div>
      </div>
    );
  }

  // ================= 2. MAIN LOGGED-IN APP =================
  const categories = ["All", "Electrician", "Plumber", "AC Repair", "Cleaning"];
  const filteredServices =
    selectedCategory === "All"
      ? services
      : services.filter((s) => s.category === selectedCategory);

  const totalEarnings = bookings
    .filter((b) => b.status === "Completed")
    .reduce((sum, b) => sum + (b.price || 0), 0);

  return (
    <div className="app-wrapper">
      <nav className="navbar">
        <div className="logo">
          <h2>
            FixIt<span>Pro</span>
          </h2>
        </div>

        <div className="nav-links">
          {user.role === "client" ? (
            <>
              <button
                className={activeTab === "services" ? "active" : ""}
                onClick={() => setActiveTab("services")}
              >
                Book Services
              </button>
              <button
                className={activeTab === "bookings" ? "active" : ""}
                onClick={() => setActiveTab("bookings")}
              >
                My Bookings ({bookings.length})
              </button>
            </>
          ) : (
            <>
              <button
                className={activeTab === "workspace" ? "active" : ""}
                onClick={() => setActiveTab("workspace")}
              >
                Customer Jobs ({bookings.length})
              </button>
              <button
                className={activeTab === "my-services" ? "active" : ""}
                onClick={() => setActiveTab("my-services")}
              >
                Post Service & Cost Range
              </button>
            </>
          )}
          <button
            className={activeTab === "profile" ? "active" : ""}
            onClick={() => setActiveTab("profile")}
          >
            My Profile
          </button>
        </div>

        <div className="user-nav-actions">
          <div
            className="user-pill"
            onClick={() => setActiveTab("profile")}
            title="View Profile"
          >
            <span className="avatar-circle">
              {user.name.charAt(0).toUpperCase()}
            </span>
            <span>{user.name}</span>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      <main className="main-content">
        {/* CLIENT SERVICES (SHOWS SERVICER DESCRIPTION + ESTIMATED COST RANGE) */}
        {user.role === "client" && activeTab === "services" && (
          <>
            <div className="hero-banner">
              <h1>Welcome back, {user.name}! 👋</h1>
              <p>
                Read each service provider&apos;s work description &amp; estimated
                cost range before booking your slot.
              </p>
            </div>

            <div className="filter-bar">
              {categories.map((cat) => (
                <button
                  key={cat}
                  className={`filter-btn ${
                    selectedCategory === cat ? "active" : ""
                  }`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="services-grid">
              {filteredServices.map((service) => {
                const srvInfo = servicersList.find(
                  (s) => s.name === service.servicerName
                );
                const activeLocksCount = bookings.filter(
                  (b) =>
                    b.assignedServicer === service.servicerName &&
                    b.status !== "Completed"
                ).length;

                return (
                  <div key={service.id} className="service-card">
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span className="category-badge">{service.category}</span>
                      <small
                        style={{
                          fontWeight: 700,
                          color: activeLocksCount > 0 ? "#fbbf24" : "#34d399",
                        }}
                      >
                        {activeLocksCount > 0
                          ? `⏳ ${service.servicerName} (${activeLocksCount} slot booked)`
                          : `🟢 ${service.servicerName} Available`}
                      </small>
                    </div>

                    <h3>{service.title}</h3>

                    {/* SERVICER DESCRIPTION BOX */}
                    <div
                      style={{
                        background: "#090d16",
                        border: "1px solid #1e293b",
                        borderRadius: "12px",
                        padding: "10px 12px",
                        marginBottom: "14px",
                      }}
                    >
                      <small
                        style={{
                          display: "block",
                          color: "#34d399",
                          fontWeight: 700,
                          marginBottom: "4px",
                        }}
                      >
                        📋 Servicer Note &amp; Work Details:
                      </small>
                      <p
                        className="service-desc"
                        style={{ marginBottom: 0, fontSize: "13px" }}
                      >
                        {service.description}
                      </p>
                    </div>

                    {srvInfo && (
                      <p
                        style={{
                          fontSize: "12.5px",
                          color: "#94a3b8",
                          marginBottom: "14px",
                          fontWeight: 600,
                        }}
                      >
                        🕒 Working Hours:{" "}
                        <strong style={{ color: "#f8fafc" }}>
                          {formatTime12(srvInfo.availFrom)} –{" "}
                          {formatTime12(srvInfo.availTo)}
                        </strong>
                      </p>
                    )}

                    <div className="card-footer">
                      <div>
                        <small
                          style={{
                            color: "#94a3b8",
                            fontSize: "11.5px",
                            fontWeight: 700,
                            display: "block",
                          }}
                        >
                          Est. Cost Range:
                        </small>
                        <span className="price-tag" style={{ fontSize: "18px" }}>
                          ₹{service.minCost} – ₹{service.maxCost}
                        </span>
                        <span className="duration-tag">⏱ {service.duration}</span>
                      </div>
                      <button
                        className="book-btn"
                        onClick={() => openBookingModal(service)}
                      >
                        Check Slots
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* CLIENT BOOKINGS */}
        {user.role === "client" && activeTab === "bookings" && (
          <div className="bookings-section">
            <h2>Client Dashboard — My Bookings & Bills</h2>
            {bookings.length === 0 ? (
              <p className="empty-msg">
                No bookings yet. Go to Book Services and schedule your first slot!
              </p>
            ) : (
              <div className="bookings-list">
                {bookings.map((b) => (
                  <div key={b.id} className="booking-card">
                    <div>
                      <span
                        className={`status-badge ${b.status
                          .toLowerCase()
                          .replace(" ", "-")}`}
                      >
                        {b.status}
                      </span>
                      <h3>{b.serviceTitle}</h3>
                      <p>
                        🛠️ Assigned Partner:{" "}
                        <strong>{b.assignedServicer || "Karthik"}</strong>
                      </p>
                      <p>
                        📅 {b.bookingDate} | ⏰ {b.timeSlot}
                      </p>
                      <p>📍 {b.address}</p>
                      {b.estimatedRange && (
                        <p>
                          📊 Estimated Range: <strong>{b.estimatedRange}</strong>
                        </p>
                      )}
                      {b.issueNotes && <p>📝 Issue: {b.issueNotes}</p>}

                      {b.price > 0 ? (
                        <div className="proof-box" style={{ marginTop: "12px" }}>
                          <p className="proof-label">🧾 Final Service Bill:</p>
                          {b.workSummary && (
                            <p style={{ fontSize: "13px", marginTop: "4px" }}>
                              <strong>Work Done:</strong> {b.workSummary}
                            </p>
                          )}
                          <p style={{ fontSize: "13px", marginTop: "4px" }}>
                            • Service / Labour Charge:{" "}
                            <strong>₹{b.serviceCharge}</strong>
                          </p>
                          {b.materials && b.materials.length > 0 && (
                            <div style={{ marginTop: "6px" }}>
                              <p style={{ fontSize: "13px", fontWeight: 700 }}>
                                • Spare Parts / Items Purchased:
                              </p>
                              {b.materials.map((m) => (
                                <p
                                  key={m.id}
                                  style={{
                                    fontSize: "12.5px",
                                    paddingLeft: "10px",
                                    color: "#cbd5e1",
                                  }}
                                >
                                  - {m.name}: <strong>₹{m.cost}</strong>
                                </p>
                              ))}
                            </div>
                          )}
                          <p
                            style={{
                              marginTop: "8px",
                              paddingTop: "8px",
                              borderTop: "1px dashed #334155",
                              fontSize: "15px",
                              color: "#34d399",
                              fontWeight: 800,
                            }}
                          >
                            Total Payable: ₹{b.price}
                          </p>
                        </div>
                      ) : (
                        <p
                          style={{
                            color: "#fbbf24",
                            fontSize: "13px",
                            marginTop: "6px",
                          }}
                        >
                          ⏳ Actual final bill within range will be updated
                          after work completion.
                        </p>
                      )}

                      {b.proofImageUrl && (
                        <div className="proof-box">
                          <p className="proof-label">✅ Work Proof Photo:</p>
                          <img
                            src={b.proofImageUrl}
                            alt="Work Proof"
                            className="proof-img"
                          />
                        </div>
                      )}

                      {b.status === "Completed" && (
                        <div className="rating-box">
                          <span>Rate Servicer: </span>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              className={`star-btn ${
                                (b.rating || 0) >= star ? "active-star" : ""
                              }`}
                              onClick={() => handleRating(b.id, star)}
                            >
                              ★
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SERVICER WORKSPACE */}
        {user.role === "servicer" && activeTab === "workspace" && (
          <div className="admin-section">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "12px",
                marginBottom: "18px",
              }}
            >
              <h2 style={{ marginBottom: 0 }}>
                Servicer Workspace — {user.name}
              </h2>
              <span className="category-badge">
                🕒 My Working Hours:{" "}
                {formatTime12(user.availFrom || "09:00")} –{" "}
                {formatTime12(user.availTo || "18:00")}
              </span>
            </div>

            <div className="stats-row">
              <div className="stat-box">
                <h3>{bookings.length}</h3>
                <p>Total Jobs</p>
              </div>
              <div className="stat-box">
                <h3>
                  {bookings.filter((b) => b.status !== "Completed").length}
                </h3>
                <p>Locked / Active Slots</p>
              </div>
              <div className="stat-box">
                <h3>₹{totalEarnings}</h3>
                <p>Total Billed Earnings</p>
              </div>
            </div>

            {bookings.length === 0 ? (
              <p className="empty-msg">No customer bookings yet.</p>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Customer & Issue</th>
                    <th>Service & Est. Range</th>
                    <th>Status (Unlock on Complete)</th>
                    <th>1. Work Proof Photo</th>
                    <th>2. Final Cost & Parts</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b.id}>
                      <td>#{b.id}</td>
                      <td>
                        <strong>{b.customerName}</strong>
                        <br />
                        <small>{b.address}</small>
                        {b.issueNotes && (
                          <>
                            <br />
                            <small style={{ color: "#fbbf24" }}>
                              Issue: {b.issueNotes}
                            </small>
                          </>
                        )}
                      </td>
                      <td>
                        <strong>{b.serviceTitle}</strong>
                        <br />
                        <small style={{ color: "#34d399" }}>
                          Est: {b.estimatedRange || "As per work"}
                        </small>
                        <br />
                        <small>
                          {b.bookingDate} • {b.timeSlot}
                        </small>
                      </td>
                      <td>
                        <select
                          value={b.status}
                          onChange={(e) =>
                            handleStatusChange(b.id, e.target.value)
                          }
                          className="status-select"
                        >
                          <option value="Pending">Pending (Locked)</option>
                          <option value="Accepted">Accepted (Locked)</option>
                          <option value="In Progress">
                            In Progress (Locked)
                          </option>
                          <option value="Completed">
                            Completed (Free Slot)
                          </option>
                        </select>
                      </td>
                      <td>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            handleProofUpload(b.id, e.target.files[0])
                          }
                        />
                        {b.proofImageUrl && (
                          <img
                            src={b.proofImageUrl}
                            alt="Thumb"
                            className="thumb-img"
                          />
                        )}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="book-btn"
                          onClick={() => openBillingModal(b)}
                        >
                          {b.price > 0
                            ? `Edit Bill (₹${b.price})`
                            : "🧾 Enter Final Cost & Parts"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* SERVICER POST SERVICE WITH COST RANGE & DESCRIPTION */}
        {user.role === "servicer" && activeTab === "my-services" && (
          <div className="admin-section">
            <h2>Post New Service (Set Estimated Cost Range &amp; Description)</h2>
            <div className="profile-card" style={{ maxWidth: "680px" }}>
              <form onSubmit={handleAddService} className="booking-form">
                <div>
                  <label>Service Title *</label>
                  <input
                    type="text"
                    required
                    value={newSvcTitle}
                    onChange={(e) => setNewSvcTitle(e.target.value)}
                    placeholder="e.g., Inverter Battery & Wiring Setup"
                  />
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "12px",
                  }}
                >
                  <div>
                    <label>Category *</label>
                    <select
                      className="status-select"
                      style={{ width: "100%", padding: "11px" }}
                      value={newSvcCategory}
                      onChange={(e) => setNewSvcCategory(e.target.value)}
                    >
                      <option value="Electrician">Electrician</option>
                      <option value="Plumber">Plumber</option>
                      <option value="AC Repair">AC Repair</option>
                      <option value="Cleaning">Cleaning</option>
                    </select>
                  </div>

                  <div>
                    <label>Estimated Duration *</label>
                    <input
                      type="text"
                      required
                      value={newSvcDuration}
                      onChange={(e) => setNewSvcDuration(e.target.value)}
                      placeholder="e.g., 45 mins"
                    />
                  </div>
                </div>

                {/* ESTIMATED COST RANGE (MIN TO MAX) */}
                <div>
                  <label>
                    Estimated Cost Range (Evalo Agum — Min ₹ to Max ₹) *
                  </label>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "12px",
                    }}
                  >
                    <div>
                      <small style={{ color: "#94a3b8" }}>Minimum Cost (₹)</small>
                      <input
                        type="number"
                        required
                        min="50"
                        value={newSvcMinCost}
                        onChange={(e) => setNewSvcMinCost(e.target.value)}
                        placeholder="e.g., 300"
                      />
                    </div>
                    <div>
                      <small style={{ color: "#94a3b8" }}>Maximum Cost (₹)</small>
                      <input
                        type="number"
                        required
                        min="50"
                        value={newSvcMaxCost}
                        onChange={(e) => setNewSvcMaxCost(e.target.value)}
                        placeholder="e.g., 900"
                      />
                    </div>
                  </div>
                </div>

                {/* SERVICER DETAILED DESCRIPTION */}
                <div>
                  <label>
                    Servicer Description (What work is covered &amp; spare
                    parts note) *
                  </label>
                  <textarea
                    rows="3"
                    required
                    value={newSvcDesc}
                    onChange={(e) => setNewSvcDesc(e.target.value)}
                    placeholder="Explain clearly what checks/repairs you will do and how final cost varies based on parts needed..."
                  />
                </div>

                <button type="submit" className="confirm-btn">
                  Publish Service with Cost Range
                </button>
              </form>
            </div>
          </div>
        )}

        {/* USER PROFILE PAGE */}
        {activeTab === "profile" && (
          <div className="profile-section">
            <div className="profile-card">
              <div className="profile-header">
                <div className="profile-avatar-lg">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2>{user.name}</h2>
                  <span className="category-badge">
                    {user.role === "client"
                      ? "Verified Customer"
                      : `Verified Partner • ${user.skill || "Technician"}`}
                  </span>
                </div>
              </div>

              {profileSavedMsg && (
                <div className="profile-toast">{profileSavedMsg}</div>
              )}

              <form onSubmit={handleProfileSave} className="booking-form">
                <div>
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={user.name}
                    onChange={(e) => setUser({ ...user, name: e.target.value })}
                  />
                </div>
                <div>
                  <label>Email Address</label>
                  <input
                    type="email"
                    value={user.email}
                    onChange={(e) =>
                      setUser({ ...user, email: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label>Primary Phone Number</label>
                  <input
                    type="tel"
                    value={user.phone}
                    onChange={(e) =>
                      setUser({ ...user, phone: e.target.value })
                    }
                  />
                </div>

                {user.role === "client" && (
                  <div>
                    <label>Additional Phone Number</label>
                    <input
                      type="tel"
                      value={user.altPhone || ""}
                      onChange={(e) =>
                        setUser({ ...user, altPhone: e.target.value })
                      }
                    />
                  </div>
                )}

                {user.role === "servicer" && (
                  <>
                    <div>
                      <label>Daily Working Hours (From — To)</label>
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr",
                          gap: "10px",
                        }}
                      >
                        <div>
                          <small style={{ color: "#94a3b8" }}>From Time</small>
                          <input
                            type="time"
                            value={user.availFrom || "09:00"}
                            onChange={(e) =>
                              setUser({ ...user, availFrom: e.target.value })
                            }
                          />
                        </div>
                        <div>
                          <small style={{ color: "#94a3b8" }}>To Time</small>
                          <input
                            type="time"
                            value={user.availTo || "18:00"}
                            onChange={(e) =>
                              setUser({ ...user, availTo: e.target.value })
                            }
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label>Service Specialization</label>
                      <input
                        type="text"
                        value={user.skill || ""}
                        onChange={(e) =>
                          setUser({ ...user, skill: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label>Verified Skill Proof</label>
                      <div className="proof-box" style={{ marginTop: "6px" }}>
                        <p className="proof-label">
                          ✅{" "}
                          {user.skillProofName || "Skill Certificate Verified"}
                        </p>
                        {user.skillProofPreview && (
                          <img
                            src={user.skillProofPreview}
                            alt="Skill Proof"
                            className="proof-img"
                          />
                        )}
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label>Address</label>
                  <textarea
                    rows="2"
                    value={user.address}
                    onChange={(e) =>
                      setUser({ ...user, address: e.target.value })
                    }
                  />
                </div>

                <div className="profile-actions">
                  <button type="submit" className="confirm-btn">
                    Save Profile Changes
                  </button>
                  <button
                    type="button"
                    className="logout-btn-lg"
                    onClick={handleLogout}
                  >
                    Logout Account
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* CLIENT BOOKING MODAL */}
      {selectedService && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div className="modal-header">
              <h3>Book: {selectedService.title}</h3>
              <button
                className="close-btn"
                onClick={() => setSelectedService(null)}
              >
                ✕
              </button>
            </div>

            <div
              style={{
                background: "#090d16",
                border: "1px solid #1e293b",
                borderRadius: "12px",
                padding: "10px 12px",
                marginBottom: "14px",
              }}
            >
              <small style={{ color: "#34d399", fontWeight: 700 }}>
                Est. Cost Range: ₹{selectedService.minCost} – ₹
                {selectedService.maxCost}
              </small>
              <p style={{ fontSize: "12.5px", color: "#cbd5e1", marginTop: "4px" }}>
                {selectedService.description}
              </p>
            </div>

            <form onSubmit={handleBookSubmit} className="booking-form">
              <div>
                <label>Select Verified Servicer</label>
                <select
                  value={chosenServicerName}
                  onChange={(e) => {
                    setChosenServicerName(e.target.value);
                    setTimeSlot("");
                  }}
                >
                  {categoryServicers.map((srv) => (
                    <option key={srv.id} value={srv.name}>
                      🛠️ {srv.name} ({srv.experience}) — Available{" "}
                      {formatTime12(srv.availFrom)} to{" "}
                      {formatTime12(srv.availTo)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label>Preferred Date</label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split("T")[0]}
                  value={bookingDate}
                  onChange={(e) => {
                    setBookingDate(e.target.value);
                    setTimeSlot("");
                  }}
                />
              </div>

              <div>
                <label>
                  Select Time Slot (
                  {activeServicerObj
                    ? `${formatTime12(
                        activeServicerObj.availFrom
                      )} – ${formatTime12(activeServicerObj.availTo)}`
                    : "Working Hours"}
                  )
                </label>
                <div className="slot-grid">
                  {MASTER_SLOTS.map((slotObj) => {
                    const withinHours = isSlotWithinWorkingHours(
                      slotObj,
                      activeServicerObj
                    );
                    const alreadyBooked = isSlotBookedForServicer(
                      chosenServicerName,
                      bookingDate,
                      slotObj.label
                    );
                    const isDisabled = !withinHours || alreadyBooked;

                    return (
                      <button
                        type="button"
                        key={slotObj.label}
                        disabled={isDisabled}
                        className={`slot-btn ${
                          timeSlot === slotObj.label ? "selected" : ""
                        }`}
                        onClick={() => setTimeSlot(slotObj.label)}
                        style={{
                          opacity: isDisabled ? 0.45 : 1,
                          cursor: isDisabled ? "not-allowed" : "pointer",
                          borderColor: alreadyBooked ? "#ef4444" : undefined,
                          color: alreadyBooked ? "#fca5a5" : undefined,
                        }}
                      >
                        {slotObj.label}
                        <br />
                        <small style={{ fontSize: "10.5px" }}>
                          {alreadyBooked
                            ? "🔒 Booked (Wait / Pick Another Servicer)"
                            : !withinHours
                            ? "⛔ Off Duty"
                            : "✅ Available"}
                        </small>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label>Your Name</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>
              <div>
                <label>Email</label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                />
              </div>
              <div>
                <label>Primary Mobile Number</label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />
              </div>
              <div>
                <label>Additional Phone Number (Optional)</label>
                <input
                  type="tel"
                  value={altPhone}
                  onChange={(e) => setAltPhone(e.target.value)}
                />
              </div>
              <div>
                <label>Service Address</label>
                <textarea
                  required
                  rows="2"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
              <div>
                <label>Describe the Issue</label>
                <input
                  type="text"
                  value={issueNotes}
                  onChange={(e) => setIssueNotes(e.target.value)}
                  placeholder="e.g., AC cooling low"
                />
              </div>

              <button type="submit" className="confirm-btn">
                Confirm Slot with {chosenServicerName}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* SERVICER POST-WORK BILLING & PARTS MODAL */}
      {billingBooking && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div className="modal-header">
              <h3>
                Final Bill — #{billingBooking.id} ({billingBooking.serviceTitle}
                )
              </h3>
              <button
                className="close-btn"
                onClick={() => setBillingBooking(null)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveFinalBill} className="booking-form">
              <div>
                <label>Work Completed Summary</label>
                <input
                  type="text"
                  required
                  value={workSummary}
                  onChange={(e) => setWorkSummary(e.target.value)}
                  placeholder="e.g., Replaced capacitor & cleaned filter"
                />
              </div>

              <div>
                <label>Your Service / Labour Charge (₹) *</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={serviceChargeInput}
                  onChange={(e) => setServiceChargeInput(e.target.value)}
                  placeholder="e.g., 450"
                />
              </div>

              <div
                style={{
                  padding: "12px",
                  borderRadius: "12px",
                  border: "1px dashed #334155",
                  background: "#090d16",
                }}
              >
                <label>Things / Spare Parts Bought for Service:</label>
                <div style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
                  <input
                    type="text"
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                    placeholder="Item name (e.g., Copper Pipe)"
                  />
                  <input
                    type="number"
                    value={itemCost}
                    onChange={(e) => setItemCost(e.target.value)}
                    placeholder="₹ Cost"
                    style={{ width: "110px" }}
                  />
                  <button
                    type="button"
                    className="book-btn"
                    onClick={handleAddMaterial}
                    style={{ whiteSpace: "nowrap" }}
                  >
                    + Add
                  </button>
                </div>

                {materialsList.length > 0 && (
                  <div style={{ marginTop: "8px" }}>
                    {materialsList.map((m) => (
                      <div
                        key={m.id}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          padding: "6px 10px",
                          background: "#131c31",
                          borderRadius: "8px",
                          marginBottom: "6px",
                          fontSize: "13px",
                        }}
                      >
                        <span>
                          {m.name} — <strong>₹{m.cost}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveMaterial(m.id)}
                          style={{
                            background: "transparent",
                            border: "none",
                            color: "#f87171",
                            cursor: "pointer",
                            fontWeight: 800,
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div
                style={{
                  padding: "12px",
                  borderRadius: "12px",
                  background: "rgba(16, 185, 129, 0.14)",
                  border: "1px solid rgba(52, 211, 153, 0.35)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ fontWeight: 700 }}>
                  Total Customer Bill (Labour + Parts):
                </span>
                <span
                  style={{ fontSize: "20px", fontWeight: 800, color: "#34d399" }}
                >
                  ₹{grandTotalBill}
                </span>
              </div>

              <button type="submit" className="confirm-btn">
                Mark Completed & Free Slot
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;