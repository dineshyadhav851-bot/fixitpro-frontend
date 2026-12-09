import React, { useState, useEffect } from "react";
import "./App.css";

const BACKEND_BASE =
  window.location.hostname === "localhost"
    ? "http://localhost:8080"
    : "https://lx4t19ll-8080.inc1.devtunnels.ms";

const BOOKING_API = `${BACKEND_BASE}/api/bookings`;
const AUTH_API = `${BACKEND_BASE}/api/auth`;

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

const VALID_ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".pdf"];

const isAllowedProofFile = (fileName) => {
  if (!fileName) return false;
  const lower = fileName.toLowerCase();
  return VALID_ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
};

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

  const [isSignup, setIsSignup] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [authRole, setAuthRole] = useState("client");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [authPhone, setAuthPhone] = useState("");
  const [authAltPhone, setAuthAltPhone] = useState("");
  const [authAddress, setAuthAddress] = useState("");
  const [authBannerMsg, setAuthBannerMsg] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [otpSent, setOtpSent] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [enteredOtp, setEnteredOtp] = useState("");
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [otpStatusMsg, setOtpStatusMsg] = useState("");

  const [authCompanyId, setAuthCompanyId] = useState("");
  const [isCompanyVerified, setIsCompanyVerified] = useState(false);
  const [companyStatusMsg, setCompanyStatusMsg] = useState("");

  const [authSkill, setAuthSkill] = useState("Electrician");
  const [authExperience, setAuthExperience] = useState("");
  const [authServiceArea, setAuthServiceArea] = useState("");
  const [authAvailFrom, setAuthAvailFrom] = useState("09:00");
  const [authAvailTo, setAuthAvailTo] = useState("18:00");
  const [skillProofPreview, setSkillProofPreview] = useState("");
  const [skillProofName, setSkillProofName] = useState("");

  const [newSvcTitle, setNewSvcTitle] = useState("");
  const [newSvcCategory, setNewSvcCategory] = useState("Electrician");
  const [newSvcDesc, setNewSvcDesc] = useState("");
  const [newSvcMinCost, setNewSvcMinCost] = useState("");
  const [newSvcMaxCost, setNewSvcMaxCost] = useState("");
  const [newSvcDuration, setNewSvcDuration] = useState("45 mins");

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

  const [billingBooking, setBillingBooking] = useState(null);
  const [serviceChargeInput, setServiceChargeInput] = useState("");
  const [materialsList, setMaterialsList] = useState([]);
  const [itemName, setItemName] = useState("");
  const [itemCost, setItemCost] = useState("");
  const [workSummary, setWorkSummary] = useState("");

  const [upiModalBooking, setUpiModalBooking] = useState(null);
  const [upiTxnRef, setUpiTxnRef] = useState("");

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
            const normalized = data.map((b) => ({
              ...b,
              materials: b.materialsJson ? JSON.parse(b.materialsJson) : b.materials || [],
            }));
            setBookings(normalized);
            localStorage.setItem("fixitpro_bookings", JSON.stringify(normalized));
          }
        }
      } catch (err) {}
    };
    loadBookings();
  }, []);

  const resetAuthHelpers = () => {
    setAuthBannerMsg("");
    setOtpSent(false);
    setIsOtpVerified(false);
    setEnteredOtp("");
    setOtpStatusMsg("");
    setIsCompanyVerified(false);
    setCompanyStatusMsg("");
  };

  const handleSendOtp = async () => {
    if (!authEmail.trim()) {
      alert("Please enter your Gmail address first!");
      return;
    }

    setOtpLoading(true);
    setOtpStatusMsg("");
    setIsOtpVerified(false);

    try {
      const res = await fetch(`${AUTH_API}/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: authEmail.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        setOtpSent(true);
        setOtpStatusMsg(data.message);
      } else {
        setOtpStatusMsg("❌ " + (data.message || "Unable to send OTP."));
      }
    } catch (err) {
      setOtpStatusMsg("❌ Backend server offline. Start Spring Boot on port 8080.");
    }
    setOtpLoading(false);
  };

  const handleVerifyOtp = async () => {
    if (!enteredOtp.trim()) return;

    try {
      const res = await fetch(`${AUTH_API}/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: authEmail.trim(),
          otp: enteredOtp.trim(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setIsOtpVerified(true);
        setOtpStatusMsg("✅ " + data.message);
      } else {
        alert("❌ " + data.message);
      }
    } catch (err) {
      alert("❌ Unable to verify OTP. Check backend connection.");
    }
  };

  const handleVerifyCompanyId = async () => {
    if (!authCompanyId.trim()) {
      alert("⚠️ Please enter your Company-Issued Verification ID!");
      return;
    }
    try {
      const res = await fetch(`${AUTH_API}/verify-company-id`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyId: authCompanyId.trim() }),
      });
      const data = await res.json();
      setIsCompanyVerified(Boolean(data.valid));
      setCompanyStatusMsg(data.message);
    } catch (err) {
      setCompanyStatusMsg("❌ Unable to verify Company ID. Check backend connection.");
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    if (!authEmail.trim() || !enteredOtp.trim() || !newPassword.trim()) {
      setAuthBannerMsg("⚠️ Please fill in your Email, Gmail OTP, and New Password!");
      return;
    }

    setAuthLoading(true);
    setAuthBannerMsg("");
    try {
      const res = await fetch(`${AUTH_API}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: authEmail.trim(),
          otp: enteredOtp.trim(),
          newPassword: newPassword.trim(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setIsForgotPassword(false);
        setAuthPassword("");
        setNewPassword("");
        resetAuthHelpers();
        setAuthBannerMsg("✅ Password updated! Please sign in with your new password.");
      } else {
        setAuthBannerMsg("❌ " + data.message);
      }
    } catch (err) {
      setAuthBannerMsg("❌ Unable to connect to the server. Please try again shortly.");
    }
    setAuthLoading(false);
  };

  const handleSkillProofChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!isAllowedProofFile(file.name)) {
      alert("❌ Invalid File! Only company-issued JPG, PNG, WEBP, or PDF certificates are accepted.");
      e.target.value = "";
      setSkillProofName("");
      setSkillProofPreview("");
      return;
    }
    setSkillProofName(file.name);
    setSkillProofPreview(URL.createObjectURL(file));
  };

  const completeLoginSession = (loggedUserObj) => {
    localStorage.setItem("fixitpro_user", JSON.stringify(loggedUserObj));
    setUser(loggedUserObj);
    setActiveTab(loggedUserObj.role === "servicer" ? "workspace" : "services");
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthBannerMsg("");

    if (!isSignup) {
      setAuthLoading(true);
      try {
        const res = await fetch(`${AUTH_API}/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: authEmail.trim(),
            password: authPassword,
          }),
        });
        const data = await res.json();

        if (data.success) {
          const loggedUser = {
            id: data.user.id,
            name: data.user.name || authEmail.split("@")[0],
            email: data.user.email,
            phone: data.user.phone || "9876543210",
            altPhone: "",
            address: "12, Anna Nagar, Chennai",
            role: authRole,
            ...(authRole === "servicer"
              ? {
                  skill: authSkill || "AC Repair",
                  experience: "4 Years",
                  availFrom: "09:00",
                  availTo: "18:00",
                }
              : {}),
          };
          completeLoginSession(loggedUser);
        } else if (data.accountNotFound) {
          setIsSignup(true);
          setAuthBannerMsg(
            "⚠️ No account found with this email! Please verify your Gmail OTP below to create a new account."
          );
        } else {
          setAuthBannerMsg(
            "❌ " + (data.message || "Incorrect password! Click Forgot Password to reset.")
          );
        }
      } catch (err) {
        setAuthBannerMsg("❌ Unable to connect to the backend server.");
      }
      setAuthLoading(false);
      return;
    }

    if (!isOtpVerified) {
      alert("⚠️ Please verify your Gmail OTP first!");
      return;
    }
    if (authRole === "servicer") {
      if (!isCompanyVerified) {
        alert("⚠️ Please verify your official FixItPro Company Verification ID first!");
        return;
      }
      if (!skillProofName) {
        alert("⚠️ Please upload your Company-Approved Certificate / ID Proof (JPG/PNG/PDF)!");
        return;
      }
    }

    setAuthLoading(true);
    const finalName = authName.trim() || authEmail.split("@")[0];

    try {
      const regRes = await fetch(`${AUTH_API}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: finalName,
          email: authEmail.trim(),
          phone: authPhone.trim() || "9876543210",
          password: authPassword,
          role: authRole.toUpperCase(),
          companyId: authCompanyId.trim().toUpperCase(),
          companyDocName: skillProofName,
        }),
      });
      const regData = await regRes.json();

      if (!regData.success) {
        setAuthBannerMsg("⚠️ " + regData.message);
        setAuthLoading(false);
        return;
      }
    } catch (err) {}

    const baseUser = {
      name: finalName,
      email: authEmail.trim(),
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
      completeLoginSession(loggedClient);
    } else {
      const loggedServicer = {
        ...baseUser,
        companyId: authCompanyId.trim().toUpperCase(),
        skill: authSkill || "Electrician",
        experience: authExperience || "3 Years",
        address: authServiceArea || "Anna Nagar Service Zone, Chennai",
        availFrom: authAvailFrom || "09:00",
        availTo: authAvailTo || "18:00",
        skillProofName: skillProofName || "Verified_Company_Certificate.pdf",
        skillProofPreview: skillProofPreview,
      };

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
      completeLoginSession(loggedServicer);
    }
    setAuthLoading(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("fixitpro_user");
    setUser(null);
    setAuthEmail("");
    setAuthPassword("");
    setNewPassword("");
    setIsForgotPassword(false);
    resetAuthHelpers();
  };

  const handleAddService = (e) => {
    e.preventDefault();
    if (Number(newSvcMaxCost) < Number(newSvcMinCost)) {
      alert("⚠️ Maximum estimated cost should be greater than Minimum cost!");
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
        b.status !== "Cancelled" &&
        b.status !== "Rejected"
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
      paymentMethod: "NONE",
      paymentStatus: "UNPAID",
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
        syncBookings([{ ...newBooking, id: Date.now() }, ...bookings]);
      }
    } catch (err) {
      syncBookings([{ ...newBooking, id: Date.now() }, ...bookings]);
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

  const handleProofUpload = async (id, e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!isAllowedProofFile(file.name)) {
      alert("❌ Only official JPG, PNG, WEBP, or PDF proof files are accepted!");
      e.target.value = "";
      return;
    }

    const localUrl = URL.createObjectURL(file);
    const updated = bookings.map((b) =>
      b.id === id ? { ...b, proofImageUrl: localUrl } : b
    );
    syncBookings(updated);

    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await fetch(`${BOOKING_API}/${id}/upload-proof`, {
        method: "POST",
        body: formData,
      });
      if (res.ok) {
        const saved = await res.json();
        if (saved.proofImageUrl) {
          const normalizedUrl = saved.proofImageUrl.replace(
            "http://localhost:8080",
            BACKEND_BASE
          );
          syncBookings(
            bookings.map((b) =>
              b.id === id ? { ...b, proofImageUrl: normalizedUrl } : b
            )
          );
        }
      }
    } catch (err) {}
  };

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
            paymentStatus: b.paymentStatus === "PAID" ? "PAID" : "UNPAID",
          }
        : b
    );
    syncBookings(updated);

    try {
      await fetch(`${BOOKING_API}/${billingBooking.id}/bill`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceCharge: Number(serviceChargeInput || 0),
          price: grandTotalBill,
          workSummary,
          materialsJson: JSON.stringify(materialsList),
        }),
      });
    } catch (err) {}

    setBillingBooking(null);
  };

  const handlePaymentAction = async (bookingId, paymentMethod, paymentStatus) => {
    const updated = bookings.map((b) =>
      b.id === bookingId
        ? { ...b, paymentMethod, paymentStatus }
        : b
    );
    syncBookings(updated);

    try {
      await fetch(`${BOOKING_API}/${bookingId}/payment`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentMethod, paymentStatus }),
      });
    } catch (err) {}
  };

  const handleConfirmUpiPayment = async (e) => {
    e.preventDefault();
    if (!upiModalBooking) return;
    await handlePaymentAction(upiModalBooking.id, "UPI", "PAID");
    setUpiModalBooking(null);
    setUpiTxnRef("");
    alert("✅ UPI Payment Confirmed! Receipt updated.");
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

  if (!user) {
    return (
      <div className="auth-wrapper">
        <div className="auth-card">
          <div className="auth-brand">
            <h1>
              FixIt<span>Pro</span>
            </h1>
            <p>
              {isForgotPassword
                ? "Reset Password via Gmail OTP"
                : isSignup
                ? authRole === "client"
                  ? "Register Client Account with Gmail OTP"
                  : "Company-Verified Technician Onboarding"
                : "Sign in to your FixItPro account"}
            </p>
          </div>

          {!isForgotPassword && (
            <div className="auth-role-tabs">
              <button
                type="button"
                className={authRole === "client" ? "active" : ""}
                onClick={() => {
                  setAuthRole("client");
                  resetAuthHelpers();
                }}
              >
                👤 Client
              </button>
              <button
                type="button"
                className={authRole === "servicer" ? "active" : ""}
                onClick={() => {
                  setAuthRole("servicer");
                  resetAuthHelpers();
                }}
              >
                🛠️ Servicer
              </button>
            </div>
          )}

          {authBannerMsg && (
            <div
              style={{
                padding: "10px 12px",
                borderRadius: "10px",
                marginBottom: "12px",
                fontSize: "13px",
                fontWeight: 600,
                background: authBannerMsg.startsWith("✅")
                  ? "rgba(16, 185, 129, 0.15)"
                  : "rgba(245, 158, 11, 0.15)",
                border: authBannerMsg.startsWith("✅")
                  ? "1px solid #10b981"
                  : "1px solid #f59e0b",
                color: authBannerMsg.startsWith("✅") ? "#34d399" : "#fbbf24",
              }}
            >
              {authBannerMsg}
            </div>
          )}

          {isForgotPassword ? (
            <form onSubmit={handleResetPasswordSubmit} className="booking-form">
              <div>
                <label>Registered Gmail Address</label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="you@gmail.com"
                />
              </div>

              <button
                type="button"
                className="book-btn"
                onClick={handleSendOtp}
                disabled={otpLoading}
                style={{ width: "100%" }}
              >
                {otpLoading ? "Sending OTP..." : "📧 Send Reset OTP to Gmail"}
              </button>

              {otpStatusMsg && (
                <p
                  style={{
                    fontSize: "12.5px",
                    fontWeight: 700,
                    color: otpStatusMsg.startsWith("❌") ? "#f87171" : "#34d399",
                  }}
                >
                  {otpStatusMsg}
                </p>
              )}

              <div>
                <label>Enter 4-Digit Gmail OTP</label>
                <input
                  type="text"
                  maxLength="4"
                  required
                  value={enteredOtp}
                  onChange={(e) => setEnteredOtp(e.target.value)}
                  placeholder="1234"
                />
              </div>

              <div>
                <label>New Password</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                />
              </div>

              <button type="submit" className="confirm-btn" disabled={authLoading}>
                {authLoading ? "Updating..." : "Update Password & Sign In"}
              </button>

              <p className="auth-switch-text">
                Remembered password?{" "}
                <span
                  onClick={() => {
                    setIsForgotPassword(false);
                    resetAuthHelpers();
                  }}
                >
                  Back to Sign In
                </span>
              </p>
            </form>
          ) : (
            <>
              <form onSubmit={handleAuthSubmit} className="booking-form">
                {isSignup && (
                  <div>
                    <label>
                      {authRole === "client"
                        ? "Full Name"
                        : "Partner / Technician Name"}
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
                  <label>Gmail Address</label>
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="you@gmail.com"
                  />
                </div>

                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <label>Password</label>
                    {!isSignup && (
                      <span
                        onClick={() => {
                          setIsForgotPassword(true);
                          resetAuthHelpers();
                        }}
                        style={{
                          fontSize: "12px",
                          color: "#38bdf8",
                          cursor: "pointer",
                          fontWeight: 700,
                        }}
                      >
                        Forgot Password?
                      </span>
                    )}
                  </div>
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
                    <label style={{ marginBottom: "8px", display: "block" }}>
                      Verify Account via Gmail OTP (Works on Laptop &amp; Mobile):
                    </label>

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
                            ? "Sending OTP to Gmail..."
                            : "📧 Send OTP to Gmail Inbox"}
                        </button>

                        {otpSent && (
                          <div style={{ display: "flex", gap: "8px" }}>
                            <input
                              type="text"
                              maxLength="4"
                              value={enteredOtp}
                              onChange={(e) => setEnteredOtp(e.target.value)}
                              placeholder="Enter 4-digit OTP"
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
                          color: otpStatusMsg.startsWith("❌")
                            ? "#f87171"
                            : "#10b981",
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
                    <div
                      style={{
                        padding: "12px",
                        borderRadius: "12px",
                        border: "1px solid #334155",
                        background: "rgba(15, 23, 42, 0.7)",
                      }}
                    >
                      <label style={{ marginBottom: "6px", display: "block" }}>
                        🏢 Company-Issued Verification ID *
                      </label>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <input
                          type="text"
                          required
                          value={authCompanyId}
                          onChange={(e) => {
                            setAuthCompanyId(e.target.value);
                            setIsCompanyVerified(false);
                          }}
                          placeholder="e.g., FIX-EMP-101"
                        />
                        <button
                          type="button"
                          className="book-btn"
                          onClick={handleVerifyCompanyId}
                          style={{ whiteSpace: "nowrap" }}
                        >
                          Verify ID
                        </button>
                      </div>
                      {companyStatusMsg && (
                        <p
                          style={{
                            fontSize: "12px",
                            fontWeight: 700,
                            marginTop: "6px",
                            color: isCompanyVerified ? "#34d399" : "#f87171",
                          }}
                        >
                          {companyStatusMsg}
                        </p>
                      )}
                    </div>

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
                      <label>
                        Upload Official Company Certificate (JPG / PNG / PDF Only) *
                      </label>
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,.pdf"
                        required
                        onChange={handleSkillProofChange}
                      />
                      {skillProofName && (
                        <small style={{ color: "#34d399", fontWeight: 700 }}>
                          ✅ Verified File Ready: {skillProofName}
                        </small>
                      )}
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  className="confirm-btn"
                  disabled={authLoading}
                >
                  {authLoading
                    ? "Please wait..."
                    : isSignup
                    ? authRole === "client"
                      ? "Create Client Account"
                      : "Verify & Register Partner"
                    : `Sign In as ${
                        authRole === "client" ? "Client" : "Servicer"
                      }`}
                </button>
              </form>

              <p className="auth-switch-text">
                {isSignup ? "Already have an account?" : "New to FixItPro?"}{" "}
                <span
                  onClick={() => {
                    setIsSignup(!isSignup);
                    resetAuthHelpers();
                  }}
                >
                  {isSignup ? "Sign In" : "Create Account"}
                </span>
              </p>
            </>
          )}
        </div>
      </div>
    );
  }

  const categories = ["All", "Electrician", "Plumber", "AC Repair", "Cleaning"];
  const filteredServices =
    selectedCategory === "All"
      ? services
      : services.filter((s) => s.category === selectedCategory);

  const myClientBookings = bookings.filter(
    (b) => b.customerEmail?.toLowerCase() === user.email?.toLowerCase()
  );

  const myServicerBookings = bookings.filter(
    (b) => b.assignedServicer?.toLowerCase() === user.name?.toLowerCase()
  );

  const totalEarnings = myServicerBookings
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
                My Bookings ({myClientBookings.length})
              </button>
            </>
          ) : (
            <>
              <button
                className={activeTab === "workspace" ? "active" : ""}
                onClick={() => setActiveTab("workspace")}
              >
                Customer Jobs ({myServicerBookings.length})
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
                    b.status !== "Completed" &&
                    b.status !== "Cancelled" &&
                    b.status !== "Rejected"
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
                        <span className="duration-tag">
                          ⏱ {service.duration}
                        </span>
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

        {user.role === "client" && activeTab === "bookings" && (
          <div className="bookings-section">
            <h2>Client Dashboard — My Bookings, Bills & Payments</h2>
            {myClientBookings.length === 0 ? (
              <p className="empty-msg">
                No bookings yet. Go to Book Services and schedule your first
                slot!
              </p>
            ) : (
              <div className="bookings-list">
                {myClientBookings.map((b) => (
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
                          📊 Estimated Range:{" "}
                          <strong>{b.estimatedRange}</strong>
                        </p>
                      )}
                      {b.issueNotes && <p>📝 Issue: {b.issueNotes}</p>}

                      {b.price > 0 ? (
                        <div
                          className="proof-box"
                          style={{ marginTop: "12px" }}
                        >
                          <p className="proof-label">🧾 Final Service Bill:</p>
                          {b.workSummary && (
                            <p style={{ fontSize: "13px", marginTop: "4px" }}>
                              <strong>Work Done:</strong> {b.workSummary}
                            </p>
                          )}
                          <p style={{ fontSize: "13px", marginTop: "4px" }}>
                            - Service / Labour Charge:{" "}
                            <strong>₹{b.serviceCharge}</strong>
                          </p>
                          {b.materials && b.materials.length > 0 && (
                            <div style={{ marginTop: "6px" }}>
                              <p style={{ fontSize: "13px", fontWeight: 700 }}>
                                - Spare Parts / Items Purchased:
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

                          <div style={{ marginTop: "10px" }}>
                            {b.paymentStatus === "PAID" ? (
                              <div
                                style={{
                                  padding: "8px 12px",
                                  borderRadius: "8px",
                                  background: "rgba(16, 185, 129, 0.16)",
                                  border: "1px solid #10b981",
                                  color: "#34d399",
                                  fontWeight: 800,
                                  fontSize: "13px",
                                }}
                              >
                                ✅ PAID via {b.paymentMethod || "UPI"} — Thank You!
                              </div>
                            ) : b.paymentStatus === "CASH_PENDING" ? (
                              <div
                                style={{
                                  padding: "8px 12px",
                                  borderRadius: "8px",
                                  background: "rgba(245, 158, 11, 0.16)",
                                  border: "1px solid #f59e0b",
                                  color: "#fbbf24",
                                  fontWeight: 700,
                                  fontSize: "13px",
                                }}
                              >
                                💵 Hand Cash Selected — Waiting for {b.assignedServicer} to confirm cash receipt.
                              </div>
                            ) : (
                              <div
                                style={{
                                  display: "flex",
                                  gap: "10px",
                                  flexWrap: "wrap",
                                  marginTop: "6px",
                                }}
                              >
                                <button
                                  type="button"
                                  className="confirm-btn"
                                  style={{ width: "auto", padding: "8px 14px" }}
                                  onClick={() => setUpiModalBooking(b)}
                                >
                                  📱 Pay ₹{b.price} via UPI (QR)
                                </button>
                                <button
                                  type="button"
                                  className="book-btn"
                                  style={{ padding: "8px 14px" }}
                                  onClick={() =>
                                    handlePaymentAction(b.id, "CASH", "CASH_PENDING")
                                  }
                                >
                                  💵 Pay by Hand Cash
                                </button>
                              </div>
                            )}
                          </div>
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
                          <p className="proof-label">✅ Official Work Proof:</p>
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
                <h3>{myServicerBookings.length}</h3>
                <p>My Assigned Jobs</p>
              </div>
              <div className="stat-box">
                <h3>
                  {
                    myServicerBookings.filter(
                      (b) =>
                        b.status !== "Completed" &&
                        b.status !== "Rejected" &&
                        b.status !== "Cancelled"
                    ).length
                  }
                </h3>
                <p>Locked / Active Slots</p>
              </div>
              <div className="stat-box">
                <h3>₹{totalEarnings}</h3>
                <p>My Billed Earnings</p>
              </div>
            </div>

            {myServicerBookings.length === 0 ? (
              <p className="empty-msg">
                No customer bookings assigned to {user.name} yet.
              </p>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Customer & Issue</th>
                    <th>Service & Est. Range</th>
                    <th>Status (Accept / Reject / Complete)</th>
                    <th>1. Official Proof (JPG/PNG/PDF)</th>
                    <th>2. Final Bill & Payment</th>
                  </tr>
                </thead>
                <tbody>
                  {myServicerBookings.map((b) => (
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
                          <option value="Rejected">
                            Rejected (Free Slot)
                          </option>
                        </select>
                      </td>
                      <td>
                        <input
                          type="file"
                          accept=".jpg,.jpeg,.png,.webp,.pdf"
                          onChange={(e) => handleProofUpload(b.id, e)}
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

                        {b.price > 0 && (
                          <div style={{ marginTop: "6px" }}>
                            {b.paymentStatus === "PAID" ? (
                              <small style={{ color: "#34d399", fontWeight: 800 }}>
                                ✅ Paid ({b.paymentMethod})
                              </small>
                            ) : b.paymentStatus === "CASH_PENDING" ? (
                              <button
                                type="button"
                                className="confirm-btn"
                                style={{
                                  padding: "5px 10px",
                                  fontSize: "12px",
                                  marginTop: "4px",
                                }}
                                onClick={() =>
                                  handlePaymentAction(b.id, "CASH", "PAID")
                                }
                              >
                                💵 Confirm Cash Received
                              </button>
                            ) : (
                              <small style={{ color: "#fbbf24" }}>
                                ⏳ Awaiting Client Payment
                              </small>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {user.role === "servicer" && activeTab === "my-services" && (
          <div className="admin-section">
            <h2>
              Post New Service (Set Estimated Cost Range &amp; Description)
            </h2>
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

                <div>
                  <label>
                    Estimated Cost Range (Min ₹ to Max ₹) *
                  </label>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "12px",
                    }}
                  >
                    <div>
                      <small style={{ color: "#94a3b8" }}>
                        Minimum Cost (₹)
                      </small>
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
                      <small style={{ color: "#94a3b8" }}>
                        Maximum Cost (₹)
                      </small>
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
                      : `Company-Verified Partner (${user.companyId || "FIX-EMP"}) • ${user.skill || "Technician"}`}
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
                      <label>Company-Verified Certificate</label>
                      <div className="proof-box" style={{ marginTop: "6px" }}>
                        <p className="proof-label">
                          ✅{" "}
                          {user.skillProofName || "Company Certificate Verified"}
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
              <p
                style={{ fontSize: "12.5px", color: "#cbd5e1", marginTop: "4px" }}
              >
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

      {billingBooking && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div className="modal-header">
              <h3>
                Final Bill — #{billingBooking.id} (
                {billingBooking.serviceTitle})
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
                <div
                  style={{ display: "flex", gap: "8px", marginBottom: "8px" }}
                >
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
                  style={{
                    fontSize: "20px",
                    fontWeight: 800,
                    color: "#34d399",
                  }}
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

      {upiModalBooking && (
        <div className="modal-overlay">
          <div className="modal-box" style={{ maxWidth: "420px", textAlign: "center" }}>
            <div className="modal-header">
              <h3>📱 Scan & Pay via UPI</h3>
              <button
                className="close-btn"
                onClick={() => setUpiModalBooking(null)}
              >
                ✕
              </button>
            </div>

            <p style={{ fontSize: "13.5px", color: "#cbd5e1", marginBottom: "10px" }}>
              Service: <strong>{upiModalBooking.serviceTitle}</strong> (Partner:{" "}
              <strong>{upiModalBooking.assignedServicer}</strong>)
            </p>

            <div
              style={{
                background: "#ffffff",
                padding: "14px",
                borderRadius: "12px",
                display: "inline-block",
                marginBottom: "12px",
              }}
            >
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
                  `upi://pay?pa=fixitpro@upi&pn=FixItPro&am=${upiModalBooking.price}&cu=INR`
                )}`}
                alt="UPI QR Code"
                style={{ width: "180px", height: "180px", display: "block" }}
              />
            </div>

            <p style={{ fontSize: "18px", fontWeight: 800, color: "#34d399", marginBottom: "4px" }}>
              Amount: ₹{upiModalBooking.price}
            </p>
            <p style={{ fontSize: "12.5px", color: "#94a3b8", marginBottom: "14px" }}>
              UPI ID: <strong>fixitpro@upi</strong> (GPay / PhonePe / Paytm)
            </p>

            <form onSubmit={handleConfirmUpiPayment} className="booking-form">
              <div style={{ textAlign: "left" }}>
                <label>UPI Reference / Transaction ID (Optional)</label>
                <input
                  type="text"
                  value={upiTxnRef}
                  onChange={(e) => setUpiTxnRef(e.target.value)}
                  placeholder="e.g., 432198765432"
                />
              </div>
              <button type="submit" className="confirm-btn">
                ✅ I Have Completed UPI Payment
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;