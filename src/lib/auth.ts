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
    console.log("signUpUser user:", user, "error:", error);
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
    console.log("doctor", JSON.stringify(doctor, null, 2));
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

    const { data: doctor, error: profileError } = await supabase
      .from("doctor")
      .select("*")
      .eq("supabase_id", user.id);

    if (profileError) {
      throw profileError;
    }
    console.log(doctor);

    // Explicitly handle null profileData
    return {
      user,
      profile: doctor ? doctor[0] ?? null : null,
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
