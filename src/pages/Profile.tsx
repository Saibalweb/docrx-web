import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { 
  User, 
  GraduationCap, 
  MapPin, 
  Edit3, 
  Share2, 
  Award,
  Sparkles,
  Map as MapIcon,
  Plus,
  ShieldCheck,
  Lock,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { AcademicDetailsForm } from "@/components/forms/AcademicDetailsForm";
import { AddressSection } from "@/components/forms/AddressSection";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { addUserInfo, setAddresses as setStoreAddresses, setSelectedAddressId } from "@/store/authSlice";
import { 
  updateProfile, 
  getProfileBySupabaseId, 
  getAddressesByDoctorId, 
  addAddress 
} from "@/services/profileService";

interface BasicDetails {
  name: string;
  email: string;
  phone: string;
}

interface AcademicDetails {
  regNo: string;
  degree: string;
  specialisation: string;
  specialisation_degree: string;
  superSpecialisation: string;
  superSpecialisation_degree: string;
  otherDetails: string;
}

interface AddressItem {
  id?: number;
  streetName: string;
  dispensaryName: string;
  city: string;
  state: string;
  postal: string;
  practiceDays: string[];
  practiceHours: { startTime: string; endTime: string };
}

const DEFAULT_BASIC: BasicDetails = {
  name: "",
  email: "",
  phone: "",
};

export default function Profile() {
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const userInfo = useAppSelector((state) => state.auth.userInfo);
  const storeAddresses = useAppSelector((state) => state.auth.addresses);
  const selectedAddressId = useAppSelector((state) => state.auth.selectedAddressId);
  
  // States
  const [basic, setBasic] = useState<BasicDetails>(DEFAULT_BASIC);
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempBasic, setTempBasic] = useState<BasicDetails>(DEFAULT_BASIC);
  const [doctorId, setDoctorId] = useState<number | null>(null);

  // Dialog States
  const [isVerificationOpen, setIsVerificationOpen] = useState(false);
  const [verifyingField, setVerifyingField] = useState<"Email" | "Phone" | "">("");
  const [verificationInput, setVerificationInput] = useState("");
  const [isAcademicOpen, setIsAcademicOpen] = useState(false);
  const [isAddressesOpen, setIsAddressesOpen] = useState(false);

  const [academicDetails, setAcademicDetails] = useState<AcademicDetails | null>(null);
  const [addresses, setAddresses] = useState<AddressItem[]>([]);
  useEffect(() => {
    if (userInfo) {
      setDoctorId(userInfo.id as unknown as number);

      const loadedBasic = {
        name: (userInfo as any).name || "",
        email: (userInfo as any).email || "",
        phone: (userInfo as any).phone || "",
      };
      setBasic(loadedBasic);
      setTempBasic(loadedBasic);

      setAcademicDetails({
        regNo: (userInfo as any).reg_no || "",
        degree: (userInfo as any).degree || "",
        specialisation: (userInfo as any).specialisation || "",
        specialisation_degree: (userInfo as any).specialistaion_degree || "",
        superSpecialisation: (userInfo as any).super_specialisation || "",
        superSpecialisation_degree: (userInfo as any).super_specialisation_degree || "",
        otherDetails: (userInfo as any).other_details || "",
      });
    }
  }, [userInfo]);

  // Sync addresses from Redux store
  useEffect(() => {
    if (storeAddresses) {
      setAddresses(storeAddresses.map(addr => ({
        id: addr.id,
        streetName: addr.streetName || "",
        dispensaryName: addr.dispensaryName || "",
        city: addr.city || "",
        state: addr.state || "",
        postal: addr.postal || "",
        practiceDays: addr.practiceDays || [],
        practiceHours: {
          startTime: addr.startTime || "",
          endTime: addr.endTime || ""
        }
      })));
    }
  }, [storeAddresses]);

  // Save basic details handler
  const handleSaveBasic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;
    try {
      const updatedProfile = await updateProfile(user.id, {
        name: tempBasic.name,
      });

      setBasic(tempBasic);
      setIsEditingName(false);
      dispatch(addUserInfo(updatedProfile));
      
      toast({
        title: "Profile Updated",
        description: "Your basic profile details have been saved successfully.",
      });
    } catch (err) {
      console.error("Failed to save profile basic details", err);
      toast({
        title: "Update Failed",
        description: "Could not save details to the server.",
        variant: "destructive"
      });
    }
  };

  const handleSaveAcademic = async (details: AcademicDetails) => {
    console.log('academic details',details);
    console.log(user?.id);
    if (!user?.id) return;
    try {
      const updatedProfile = await updateProfile(user.id, {
        reg_no: details.regNo,
        degree: details.degree,
        specialisation: details.specialisation,
        specialistaion_degree: details.specialisation_degree || null,
        super_specialisation: details.superSpecialisation,
        super_specialisation_degree: details.superSpecialisation_degree || null,
        other_details: details.otherDetails
      });

      setAcademicDetails(details);
      dispatch(addUserInfo(updatedProfile));

      toast({
        title: "Academic Details Saved",
        description: "Your academic credentials have been updated successfully.",
      });
      setIsAcademicOpen(false);
    } catch (err) {
      console.error("Failed to save academic details", err);
      toast({
        title: "Failed to Save",
        description: "Could not save academic credentials.",
        variant: "destructive"
      });
    }
  };

  const handleSaveAddress = async (newAddr: AddressItem) => {
    if (!doctorId) {
      toast({
        title: "Error adding address",
        description: "Doctor profile is not loaded yet.",
        variant: "destructive"
      });
      return;
    }
    try {
      await addAddress({
        doctor_id: doctorId,
        streetName: newAddr.streetName,
        dispensaryName: newAddr.dispensaryName,
        city: newAddr.city,
        state: newAddr.state,
        postal: newAddr.postal,
        practiceDays: newAddr.practiceDays,
        startTime: newAddr.practiceHours.startTime,
        endTime: newAddr.practiceHours.endTime,
      });

      // Refresh addresses and sync to Redux store
      const dbAddresses = await getAddressesByDoctorId(doctorId);
      dispatch(setStoreAddresses(dbAddresses));

      // Refresh profile so is_completed (recomputed by DB trigger) stays in sync
      if (user?.id) {
        const freshProfile = await getProfileBySupabaseId(user.id);
        if (freshProfile) {
          dispatch(addUserInfo(freshProfile));
        }
      }

      toast({
        title: "Address Added",
        description: "New practice location has been saved successfully.",
      });
      setIsAddressesOpen(false);
    } catch (err) {
      console.error("Failed to add address", err);
      toast({
        title: "Failed to Add Address",
        description: "Could not save address to database.",
        variant: "destructive"
      });
    }
  };

  const handleSetCurrentAddress = (addr: AddressItem) => {
    if (!addr.id) return;
    dispatch(setSelectedAddressId(addr.id));
    toast({
      title: "Current Address Updated",
      description: `"${addr.dispensaryName}" is now your current practice address.`,
    });
  };

  // Trigger verification modal
  const handleVerify = (field: "Email" | "Phone") => {
    setVerifyingField(field);
    setVerificationInput(field === "Email" ? basic.email : basic.phone);
    setIsVerificationOpen(true);
  };

  // Proceed with verification
  const handleProceedVerification = async () => {
    if (!user?.id || !verifyingField) return;
    try {
      const fieldKey = verifyingField === "Email" ? "email" : "phone";
      const updatedProfile = await updateProfile(user.id, {
        [fieldKey]: verificationInput
      });

      setBasic(prev => ({
        ...prev,
        [fieldKey]: verificationInput
      }));
      setTempBasic(prev => ({
        ...prev,
        [fieldKey]: verificationInput
      }));

      dispatch(addUserInfo(updatedProfile));
      setIsVerificationOpen(false);
      
      toast({
        title: "Profile Updated",
        description: `Your ${verifyingField.toLowerCase()} has been updated successfully.`,
      });
    } catch (err) {
      console.error(err);
      toast({
        title: "Update Failed",
        description: `Could not update your ${verifyingField.toLowerCase()}.`,
        variant: "destructive"
      });
    }
  };

  // Share profile
  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({
      title: "Link Copied",
      description: "Doctor profile link has been copied to your clipboard.",
    });
  };

  return (
    <>
      <Helmet>
        <title>{`${basic.name} - DocRx Profile`}</title>
        <meta name="description" content="View and update doctor credentials, qualifications, and active practice addresses." />
        <link rel="canonical" href="/profile" />
      </Helmet>

      <div className="max-w-6xl mx-auto py-10 px-4 md:px-6 space-y-8 animate-in fade-in slide-in-from-top-4 duration-300">
        
        {/* Page Title Header */}
        <div className="flex items-center gap-3 border-b border-outline-variant/30 pb-6">
          <h2 className="text-3xl font-extrabold text-on-surface tracking-tight">Profile</h2>
        </div>

        {/* 1. Profile Header Card */}
        <section className="bg-white border border-outline-variant rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center gap-6 md:gap-8 relative overflow-hidden shadow-sm">
          {/* Atmospheric gradient background glow */}
          <div className="absolute -right-24 -top-24 w-80 h-80 bg-primary/5 blur-3xl rounded-full pointer-events-none"></div>
          
          <div className="relative group shrink-0">
            <div className="w-28 h-28 md:w-32 md:h-32 rounded-full border-4 border-white shadow-md overflow-hidden relative">
              <img 
                className="w-full h-full object-cover" 
                alt="Doctor headshot" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBTRlnj0rFExGFjkUCgLgKUOm76WU1pGYEnfzgBf286fRv6vMbEqc1lrbAzy-LD7kdyzvZZqOZ8zUCYYLRgNn3Z39GmO-8NrzEniwlmW46sYPx_m1M8Cb5y3G-sUmOePWiarstU0pAGN4qFEPvzdSqI7NeTe2iPJfzdR2DUXxSlZx4X4sy9Q48BedVCA1AJS9L2QYgZcqL5r1Sv3rw5XlfaCFoJha480dquP6hSdmJanC3hcG6Qdy2Kxg"
              />
            </div>
            <button 
              onClick={() => toast({ title: "Edit Photo", description: "Photo upload is disabled in demo mode." })}
              className="absolute bottom-1 right-1 bg-primary text-white p-2 rounded-full shadow-lg hover:scale-105 active:scale-95 transition-all"
            >
              <Edit3 className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-grow text-center md:text-left space-y-3">
            <div>
              <h3 className="text-2xl md:text-3xl font-extrabold text-on-surface font-manrope">{basic.name}</h3>
              <p className="text-sm font-semibold text-on-surface-variant mt-1">
                {academicDetails?.specialisation || academicDetails?.superSpecialisation} <span className="text-outline mx-1.5">•</span> Reg: {academicDetails?.regNo}
              </p>
            </div>
            
            <div className="flex flex-wrap gap-2 justify-center md:justify-start pt-1">
              {academicDetails?.degree && (
                <span className="px-3 py-1 bg-surface-container-low text-primary text-xs font-bold rounded-full border border-outline-variant/30">
                  {academicDetails.degree}
                </span>
              )}
              {academicDetails?.specialisation_degree && (
                <span className="px-3 py-1 bg-surface-container-low text-primary text-xs font-bold rounded-full border border-outline-variant/30">
                  {academicDetails.specialisation_degree}
                </span>
              )}
              {academicDetails?.superSpecialisation_degree && (
                <span className="px-3 py-1 bg-surface-container-low text-primary text-xs font-bold rounded-full border border-outline-variant/30">
                  {academicDetails.superSpecialisation_degree}
                </span>
              )}
              <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full flex items-center gap-1 border border-emerald-100 shadow-sm">
                <ShieldCheck className="h-3.5 w-3.5 fill-emerald-100" />
                Verified Specialist
              </span>
            </div>
          </div>

          <div className="shrink-0 flex gap-2 w-full md:w-auto justify-center">
            <Button 
              onClick={handleShare}
              className="px-5 h-11 bg-primary hover:bg-primary-container text-white font-bold rounded-xl shadow-sm transition-all flex items-center gap-2 w-full md:w-auto justify-center"
            >
              <Share2 className="h-4 w-4" />
              Share Profile
            </Button>
          </div>
        </section>

        {/* 2. Grid Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-start">
          
          {/* LEFT COLUMN: Basic & Academic Details */}
          <div className="lg:col-span-7 space-y-6 md:space-y-8">
            
            {/* Basic Details Card */}
            <div className="bg-white border border-outline-variant rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-outline-variant/30 pb-4 mb-6">
                <h4 className="text-lg font-bold text-primary flex items-center gap-2">
                  <User className="h-5 w-5 text-primary shrink-0" />
                  Basic Details
                </h4>
              </div>

              <div className="space-y-5">
                <div className="space-y-1">
                  <Label className="text-xs font-bold text-on-surface-variant">Full Name</Label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      {isEditingName ? (
                        <Input 
                          id="edit-name"
                          value={tempBasic.name} 
                          onChange={(e) => setTempBasic({...tempBasic, name: e.target.value})}
                          className="h-11 border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-lg"
                        />
                      ) : (
                        <Input 
                          disabled 
                          value={basic.name} 
                          className="h-11 bg-surface-container-low border-outline-variant rounded-lg text-on-surface cursor-not-allowed font-medium"
                        />
                      )}
                    </div>
                    {isEditingName ? (
                      <div className="flex gap-2">
                        <Button 
                          variant="ghost"
                          onClick={() => {
                            setTempBasic(basic);
                            setIsEditingName(false);
                          }}
                          className="h-11 font-bold rounded-lg text-xs"
                        >
                          Cancel
                        </Button>
                        <Button 
                          onClick={handleSaveBasic}
                          className="h-11 bg-primary hover:bg-primary-container text-white font-bold rounded-lg text-xs"
                        >
                          Save
                        </Button>
                      </div>
                    ) : (
                      <Button 
                        variant="outline"
                        onClick={() => setIsEditingName(true)}
                        className="h-11 border-primary text-primary hover:bg-primary/5 font-bold rounded-lg px-4"
                      >
                        Edit
                      </Button>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-bold text-on-surface-variant">Email ID</Label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Input 
                          disabled 
                          value={basic.email} 
                          className="h-11 bg-surface-container-low border-outline-variant rounded-lg text-on-surface cursor-not-allowed pl-4 pr-24 font-medium"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50/50 px-2 py-0.5 rounded border border-emerald-100 uppercase tracking-wide">
                          Verified
                        </span>
                      </div>
                      <Button 
                        variant="outline"
                        onClick={() => handleVerify("Email")}
                        className="h-11 border-primary text-primary hover:bg-primary/5 font-bold rounded-lg px-4"
                      >
                        Edit
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-bold text-on-surface-variant">Phone Number</Label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Input 
                          disabled 
                          value={basic.phone} 
                          className="h-11 bg-surface-container-low border-outline-variant rounded-lg text-on-surface cursor-not-allowed pl-4 pr-24 font-medium"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50/50 px-2 py-0.5 rounded border border-emerald-100 uppercase tracking-wide">
                          Verified
                        </span>
                      </div>
                      <Button 
                        variant="outline"
                        onClick={() => handleVerify("Phone")}
                        className="h-11 border-primary text-primary hover:bg-primary/5 font-bold rounded-lg px-4"
                      >
                        Edit
                      </Button>
                    </div>
                  </div>
                </div>
            </div>

            {/* Academic Details Card */}
            <div className="bg-white border border-outline-variant rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-outline-variant/30 pb-4 mb-6">
                <h4 className="text-lg font-bold text-primary flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-primary shrink-0" />
                  Academic Details
                </h4>
                <Button 
                  variant="link" 
                  onClick={() => setIsAcademicOpen(true)}
                  className="text-primary hover:underline font-bold text-xs p-0 flex items-center gap-1"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Manage Details
                </Button>
              </div>

              {/* Dynamic Academic List */}
              <div className="space-y-4">
                {academicDetails && (academicDetails.regNo || academicDetails.degree || academicDetails.specialisation || academicDetails.specialisation_degree || academicDetails.superSpecialisation || academicDetails.superSpecialisation_degree) ? (
                  <div className="space-y-4">
                    {/* Registration */}
                    {academicDetails.regNo && (
                      <div className="flex items-start gap-4 p-4 border border-outline-variant/40 rounded-xl hover:border-primary/20 transition-all bg-surface-container-low/10">
                        <div className="p-2.5 bg-primary/5 text-primary rounded-xl shrink-0">
                          <ShieldCheck className="h-5 w-5" />
                        </div>
                        <div className="space-y-0.5">
                          <p className="font-bold text-on-surface text-base">
                            Reg: {academicDetails.regNo}
                          </p>
                          <p className="text-xs text-outline font-medium">Medical Registration</p>
                        </div>
                      </div>
                    )}

                    {/* Saved details */}
                    {academicDetails.degree && (
                      <div className="flex items-start gap-4 p-4 border border-outline-variant/40 rounded-xl hover:border-primary/20 transition-all bg-surface-container-low/10">
                        <div className="p-2.5 bg-primary/5 text-primary rounded-xl shrink-0">
                          <Award className="h-5 w-5" />
                        </div>
                        <div className="space-y-0.5">
                          <p className="font-bold text-on-surface text-base">
                            {academicDetails.degree}
                          </p>
                          {academicDetails.otherDetails && (
                            <p className="text-sm text-on-surface-variant">
                              {academicDetails.otherDetails}
                            </p>
                          )}
                          <p className="text-xs text-outline font-medium">UG Qualification</p>
                        </div>
                      </div>
                    )}

                    {(academicDetails.specialisation || academicDetails.specialisation_degree) && (
                      <div className="flex items-start gap-4 p-4 border border-outline-variant/40 rounded-xl hover:border-primary/20 transition-all bg-surface-container-low/10">
                        <div className="p-2.5 bg-primary/5 text-primary rounded-xl shrink-0">
                          <Sparkles className="h-5 w-5" />
                        </div>
                        <div className="space-y-0.5">
                          <p className="font-bold text-on-surface text-base">
                            {academicDetails.specialisation_degree || "PG Degree"}
                            {academicDetails.specialisation && ` - ${academicDetails.specialisation}`}
                          </p>
                          <p className="text-xs text-outline font-medium">Post Graduate Qualification</p>
                        </div>
                      </div>
                    )}

                    {(academicDetails.superSpecialisation || academicDetails.superSpecialisation_degree) && (
                      <div className="flex items-start gap-4 p-4 border border-outline-variant/40 rounded-xl hover:border-primary/20 transition-all bg-surface-container-low/10">
                        <div className="p-2.5 bg-primary/5 text-primary rounded-xl shrink-0">
                          <ShieldCheck className="h-5 w-5 text-primary" />
                        </div>
                        <div className="space-y-0.5">
                          <p className="font-bold text-on-surface text-base">
                            {academicDetails.superSpecialisation_degree || "Super Speciality"}
                            {academicDetails.superSpecialisation && ` - ${academicDetails.superSpecialisation}`}
                          </p>
                          <p className="text-xs text-outline font-medium">Super Specialisation</p>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center p-8 rounded-xl border border-dashed border-outline-variant/60 bg-surface-container-low/10 text-center space-y-3">
                    <div className="p-3 bg-primary/5 text-primary rounded-full">
                      <GraduationCap className="h-6 w-6 text-primary" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold text-on-surface text-sm">No Academic Details Saved</p>
                      <p className="text-xs text-outline leading-relaxed max-w-[240px]">
                        Add your registration, degree and specialization details to display on your profile.
                      </p>
                    </div>
                    <Button
                      onClick={() => setIsAcademicOpen(true)}
                      size="sm"
                      className="mt-2 bg-primary text-white font-semibold flex items-center gap-1.5 text-xs shadow-sm hover:bg-primary/90"
                    >
                      <Plus className="h-4 w-4" />
                      Add Academic Details
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Addresses & Profile Completeness */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Addresses Card */}
            <div className="bg-white border border-outline-variant rounded-2xl p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-outline-variant/30 pb-4">
                <h4 className="text-lg font-bold text-primary flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary shrink-0" />
                  Addresses
                </h4>
                <Button 
                  variant="link" 
                  onClick={() => setIsAddressesOpen(true)}
                  className="text-primary hover:underline font-bold text-xs p-0 flex items-center gap-1"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Manage
                </Button>
              </div>

              {/* Dynamic / Saved Addresses */}
              <div className="space-y-4">
                {addresses.length > 0 ? (
                  addresses.map((addr, i) => {
                    const isCurrent = addr.id ? addr.id === selectedAddressId : i === 0;
                    return (
                    <div key={i} className="p-4 bg-surface-container-low/20 rounded-xl border border-outline-variant/30 relative hover:border-primary/20 transition-all">
                      <span className={`absolute top-4 right-4 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide ${
                        isCurrent ? "bg-primary text-white" : "bg-surface-container text-on-surface-variant"
                      }`}>
                        {isCurrent ? "Current Address" : "Practice Location"}
                      </span>
                      <p className="font-bold text-on-surface text-base mt-2">{addr.dispensaryName}</p>
                      <p className="text-sm text-on-surface-variant mt-1.5 leading-relaxed">
                        {addr.streetName},<br />
                        {addr.city}, {addr.state} - {addr.postal}
                      </p>
                      <div className="mt-3 flex items-center justify-between text-xs text-outline font-semibold">
                        <span>Days: {addr.practiceDays?.join(", ") || "All days"}</span>
                        <span>{addr.practiceHours?.startTime && `${addr.practiceHours.startTime} - ${addr.practiceHours.endTime}`}</span>
                      </div>
                      <div className="mt-3 pt-3 border-t border-outline-variant/20">
                        {isCurrent ? (
                          <span className="text-xs font-bold text-primary flex items-center gap-1.5">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            This is your current practice address
                          </span>
                        ) : (
                          <Button
                            onClick={() => handleSetCurrentAddress(addr)}
                            size="sm"
                            variant="outline"
                            className="text-xs font-bold border-primary text-primary hover:bg-primary/5 rounded-lg px-3 h-8"
                          >
                            Set as Current
                          </Button>
                        )}
                      </div>
                    </div>
                    );
                  })
                ) : (
                  // Empty State for Addresses
                  <div className="flex flex-col items-center justify-center p-8 rounded-xl border border-dashed border-outline-variant/60 bg-surface-container-low/10 text-center space-y-3">
                    <div className="p-3 bg-primary/5 text-primary rounded-full">
                      <MapPin className="h-6 w-6 text-primary" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold text-on-surface text-sm">No Addresses Saved</p>
                      <p className="text-xs text-outline leading-relaxed max-w-[240px]">
                        Add your clinic, hospital, or dispensary location to show on prescriptions and receipts.
                      </p>
                    </div>
                    <Button
                      onClick={() => setIsAddressesOpen(true)}
                      size="sm"
                      className="mt-2 bg-primary text-white font-semibold flex items-center gap-1.5 text-xs shadow-sm hover:bg-primary/90"
                    >
                      <Plus className="h-4 w-4" />
                      Add New Address
                    </Button>
                  </div>
                )}

                {/* Bouncing Map Indicator graphic */}
                {addresses.length > 0 && (
                  <div className="w-full h-40 rounded-xl overflow-hidden border border-outline-variant shadow-inner mt-4 relative">
                    <div className="w-full h-full bg-surface-container flex items-center justify-center overflow-hidden">
                      <div 
                        className="absolute inset-0 opacity-25" 
                        style={{ 
                          backgroundImage: "radial-gradient(#00478d 1px, transparent 1px)", 
                          backgroundSize: "20px 20px" 
                        }}
                      ></div>
                      <div className="z-10 flex flex-col items-center gap-1.5">
                        <MapIcon className="h-10 w-10 text-primary animate-pulse" />
                        <span className="text-xs font-bold text-primary">{addresses[0]?.city || "Practice Location"}</span>
                      </div>
                      <div className="absolute top-[40%] left-[53%] -translate-x-1/2 -translate-y-1/2">
                        <MapPin className="h-8 w-8 text-destructive fill-destructive/20 animate-bounce" />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Profile Completeness Card */}
            <div className="p-6 bg-primary text-white rounded-2xl shadow-md space-y-4 relative overflow-hidden">
              <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-white/5 blur-xl rounded-full pointer-events-none"></div>
              
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold tracking-wider opacity-85">Clinical Standing</span>
                <h5 className="text-lg font-bold flex items-center gap-2">
                  Profile Completeness
                </h5>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex-grow bg-white/20 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-secondary-container h-full w-[85%] transition-all duration-1000"></div>
                </div>
                <span className="font-extrabold text-xl text-secondary-container">85%</span>
              </div>
              
              <p className="text-xs leading-relaxed text-white/80">
                Add clinical awards to reach 100% and gain a "Top Rated" practitioner badge.
              </p>
              
              <Button 
                onClick={() => toast({ title: "Clinical Awards", description: "Awards module will be available in the next release." })}
                className="w-full h-11 bg-white text-primary hover:bg-white/95 font-bold rounded-xl shadow-sm transition-colors text-sm"
              >
                Update Now
              </Button>
            </div>
            
          </div>

        </div>

      </div>

      {/* Verification Modal Dialog (triggers on email/phone change) */}
      <Dialog open={isVerificationOpen} onOpenChange={setIsVerificationOpen}>
        <DialogContent className="max-w-md bg-white border border-outline-variant rounded-2xl p-6 md:p-8 shadow-2xl">
          <DialogHeader className="flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-red-50 text-destructive rounded-full flex items-center justify-center mb-4 border border-red-100 shadow-sm">
              <Lock className="h-8 w-8 text-destructive" />
            </div>
            <DialogTitle className="text-2xl font-extrabold text-on-surface">
              Update {verifyingField}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6 mt-2">
            <p className="text-sm font-medium text-center text-on-surface-variant leading-relaxed">
              Enter your new <span className="font-bold text-primary">{verifyingField.toLowerCase()}</span> details to update your profile.
            </p>

            <div className="space-y-4">
              <div className="space-y-1">
                <Label htmlFor="verification-input" className="text-xs font-bold text-on-surface-variant">New {verifyingField}</Label>
                <Input
                  id="verification-input"
                  type={verifyingField === "Email" ? "email" : "text"}
                  value={verificationInput}
                  onChange={(e) => setVerificationInput(e.target.value)}
                  placeholder={`e.g. ${verifyingField === "Email" ? "doctor@docryx.com" : "+91 98765 43210"}`}
                  className="h-11 border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-lg"
                />
              </div>
              
              <div className="flex flex-col gap-2.5 pt-2">
                <Button 
                  onClick={handleProceedVerification}
                  disabled={!verificationInput.trim()}
                  className="w-full h-12 bg-primary hover:bg-primary-container text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                >
                  Verify & Save
                </Button>
                <Button 
                  variant="ghost" 
                  onClick={() => setIsVerificationOpen(false)}
                  className="w-full h-12 text-on-surface-variant hover:bg-surface-container-high rounded-xl font-bold transition-all"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Academic Details Management Dialog */}
      <Dialog open={isAcademicOpen} onOpenChange={setIsAcademicOpen}>
        <DialogContent className="max-w-xl bg-white border border-outline-variant rounded-2xl p-6 overflow-y-auto max-h-[90vh]">
          <DialogHeader className="border-b border-outline-variant/30 pb-3 mb-4">
            <DialogTitle className="text-xl font-bold text-primary flex items-center gap-2">
              <GraduationCap className="h-6 w-6 text-primary" />
              Manage Academic Details
            </DialogTitle>
          </DialogHeader>
          <AcademicDetailsForm initialDetails={academicDetails} onSave={handleSaveAcademic} />
        </DialogContent>
      </Dialog>

      {/* Address Section Management Dialog */}
      <Dialog open={isAddressesOpen} onOpenChange={setIsAddressesOpen}>
        <DialogContent className="max-w-xl bg-white border border-outline-variant rounded-2xl p-6 overflow-y-auto max-h-[90vh]">
          <DialogHeader className="border-b border-outline-variant/30 pb-3 mb-4">
            <DialogTitle className="text-xl font-bold text-primary flex items-center gap-2">
              <MapPin className="h-6 w-6 text-primary" />
              Manage Practice Addresses
            </DialogTitle>
          </DialogHeader>
          <AddressSection
            addresses={addresses}
            onAddAddress={handleSaveAddress}
            selectedId={selectedAddressId}
            onSelectCurrent={handleSetCurrentAddress}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
