import { supabase } from "./supabase";

export const signUpUser = async (
  name: string,
  email: string,
  password: string
) => {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    const user = data?.user ?? null;
    if (!user) {
      throw new Error("No user returned from signUp");
    }
    const now = new Date().toISOString();
    const { data: doctor, error: profileError } = await supabase
      .from("doctor")
      .insert([
        { supabase_id: user.id, email, name, created_at: now, updated_at: now },
      ]);

    if (profileError) {
      throw profileError;
    }
    return {
      user,
      profile: doctor ? doctor[0] ?? null : null,
    };
  } catch (error) {
    console.error("Error signing up:", error);
  }
};
export const signInUser = async (email: string, password: string) => {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    const user = data?.user ?? null;
    if (!user) {
      throw new Error("No user returned from signIn");
    }
    const { data: doctor_data, error: profileError } = await supabase
      .from("doctor")
      .select("*")
      .eq("supabase_id", user.id)
      .maybeSingle();

    if (profileError) {
      throw profileError;
    }

    let addresses = [];
    if (doctor_data?.id) {
      const { getAddressesByDoctorId } = await import("@/services/profileService");
      addresses = await getAddressesByDoctorId(doctor_data.id);
    }

    return {
      user,
      profile: doctor_data ?? null,
      addresses,
    };
  } catch (error) {
    console.error("Error signing in:", error);
  }
};
export const signOutUser = async () => {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw error;
    }
  } catch (error) {
    console.error("Error signing out:", error);
  }
};
