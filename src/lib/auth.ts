import { supabase } from "./supabase";

export const signUpUser = async (
  email: string,
  password: string,
  name: string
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

    const { data: doctor, error: profileError } = await supabase
      .from("doctor")
      .insert([{ supabase_id: user.id, email, name }]);

    if (profileError) {
      throw profileError;
    }

    // Explicitly handle null profileData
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
      password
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
