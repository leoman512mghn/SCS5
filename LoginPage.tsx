import { useState } from "react";
import { motion } from "motion/react";
import { Loader2 } from "lucide-react";
import {
  projectId,
  publicAnonKey,
} from "../utils/supabase/info";

interface LoginPageProps {
  onLogin: (user: any) => void;
  onAdminLogin: (admin: any) => void;
}

export function LoginPage({
  onLogin,
  onAdminLogin,
}: LoginPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [username, setUsername] = useState("");
  const [discordId, setDiscordId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [banInfo, setBanInfo] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBanInfo(null);
    setLoading(true);

    try {
      if (isAdmin) {
        // Admin login
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-e123d47c/admin-login`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${publicAnonKey}`,
            },
            body: JSON.stringify({ username, password }),
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "فشل تسجيل دخول المسؤول",
          );
        }

        onAdminLogin(data.admin);
      } else if (isLogin) {
        // User login
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-e123d47c/login`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${publicAnonKey}`,
            },
            body: JSON.stringify({ username, discordId }),
          },
        );

        const data = await response.json();
        console.log("Login response:", {
          status: response.status,
          data,
        });

        if (
          response.status === 403 &&
          data.error === "banned"
        ) {
          setBanInfo(data.ban);
          throw new Error("تم حظرك من الموقع");
        }

        if (!response.ok) {
          throw new Error(data.error || "فشل تسجيل الدخول");
        }

        onLogin(data.user);
      } else {
        // User signup
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-e123d47c/signup`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${publicAnonKey}`,
            },
            body: JSON.stringify({ username, discordId }),
          },
        );

        const data = await response.json();
        console.log("Signup response:", {
          status: response.status,
          data,
        });

        if (!response.ok) {
          throw new Error(data.error || "فشل إنشاء الحساب");
        }

        onLogin(data.user);
      }
    } catch (err: any) {
      console.error("Login/Signup error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-purple-900 to-black relative overflow-hidden">
      {/* Animated background particles */}
      <div className="absolute inset-0">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-purple-500 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.2, 1, 0.2],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      {/* Login card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md mx-4"
      >
        <motion.div
          className="bg-black/50 backdrop-blur-xl rounded-2xl shadow-2xl border border-purple-500/20 overflow-hidden"
          whileHover={{
            boxShadow: "0 0 30px rgba(168, 85, 247, 0.4)",
          }}
        >
          {/* Header */}
          <div className="p-8 bg-gradient-to-r from-purple-600 to-pink-600 relative">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{
                duration: 20,
                repeat: Infinity,
                ease: "linear",
              }}
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage:
                  "radial-gradient(circle, white 1px, transparent 1px)",
                backgroundSize: "20px 20px",
              }}
            />
            <motion.h1
              className="text-4xl text-center text-white relative z-10"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", duration: 0.7 }}
            >
              🦂 Scorpion
            </motion.h1>
            <motion.p
              className="text-center text-purple-100 mt-2 relative z-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              {isAdmin
                ? "لوحة تحكم الإدارة"
                : isLogin
                  ? "تسجيل الدخول"
                  : "إنشاء حساب جديد"}
            </motion.p>
          </div>

          {/* Form */}
          <div className="p-8">
            {banInfo && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="mb-6 p-4 bg-red-500/20 border border-red-500 rounded-lg"
              >
                <p className="text-red-400 text-center mb-2">
                  تم حظرك من الموقع
                </p>
                <div className="text-sm text-red-300 space-y-1">
                  <p>السبب: {banInfo.reason}</p>
                  <p>المدة: {banInfo.duration} ساعة</p>
                  <p>
                    ينتهي في:{" "}
                    {new Date(banInfo.endDate).toLocaleString(
                      "ar-EG",
                    )}
                  </p>
                  <p>تم الحظر بواسطة: {banInfo.adminName}</p>
                </div>
              </motion.div>
            )}

            {error && !banInfo && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mb-4 p-4 bg-red-500/20 border border-red-500 rounded-lg"
              >
                <p className="text-red-400 text-center mb-2">
                  {error}
                </p>
                {error.includes("غير موجود") && (
                  <div className="space-y-2">
                    <p className="text-sm text-red-300 text-center">
                      💡 تأكد من كتابة اسم المستخدم و Discord ID
                      بشكل صحيح، أو قم بإنشاء حساب جديد
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setIsLogin(false);
                        setError("");
                        setUsername("");
                        setDiscordId("");
                      }}
                      className="w-full text-sm py-2 bg-purple-600/50 hover:bg-purple-600 text-white rounded transition-colors"
                    >
                      إنشاء حساب جديد
                    </button>
                  </div>
                )}
                {error.includes("غير صحيح") && (
                  <p className="text-sm text-red-300 text-center">
                    💡 تأكد من إدخال نفس البيانات المستخدمة عند
                    إنشاء الحساب
                  </p>
                )}
                {error.includes("مسجل مسبقاً") && (
                  <div className="space-y-2">
                    <p className="text-sm text-red-300 text-center">
                      💡 هذا الحساب موجود بالفعل، يمكنك تسجيل
                      الدخول
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setIsLogin(true);
                        setError("");
                      }}
                      className="w-full text-sm py-2 bg-purple-600/50 hover:bg-purple-600 text-white rounded transition-colors"
                    >
                      تسجيل الدخول
                    </button>
                  </div>
                )}
              </motion.div>
            )}

            <div className="flex gap-2 mb-6">
              <button
                type="button"
                onClick={() => {
                  setIsAdmin(false);
                  setPassword("");
                  setError("");
                  setBanInfo(null);
                }}
                className={`flex-1 py-2 rounded-lg transition-colors ${
                  !isAdmin
                    ? "bg-purple-600 text-white"
                    : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                }`}
              >
                مستخدم
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAdmin(true);
                  setDiscordId("");
                  setError("");
                  setBanInfo(null);
                }}
                className={`flex-1 py-2 rounded-lg transition-colors ${
                  isAdmin
                    ? "bg-purple-600 text-white"
                    : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                }`}
              >
                إداري
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <motion.div
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                <label className="block text-purple-300 mb-2">
                  اسم المستخدم
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-gray-900/50 border border-purple-500/30 rounded-lg text-white focus:outline-none focus:border-purple-500 transition-colors"
                  placeholder="أدخل اسم المستخدم"
                />
              </motion.div>

              {!isAdmin && (
                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  <label className="block text-purple-300 mb-2">
                    Discord ID
                  </label>
                  <input
                    type="text"
                    value={discordId}
                    onChange={(e) =>
                      setDiscordId(e.target.value)
                    }
                    required
                    className="w-full px-4 py-3 bg-gray-900/50 border border-purple-500/30 rounded-lg text-white focus:outline-none focus:border-purple-500 transition-colors"
                    placeholder="أدخل Discord ID الخاص بك"
                  />
                  {isLogin && (
                    <p className="text-xs text-purple-400 mt-1">
                      ⚠️ يجب استخدام نفس البيانات المستخدمة عند
                      إنشاء الحساب
                    </p>
                  )}
                </motion.div>
              )}

              {isAdmin && (
                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  <label className="block text-purple-300 mb-2">
                    كلمة المرور
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                    required
                    className="w-full px-4 py-3 bg-gray-900/50 border border-purple-500/30 rounded-lg text-white focus:outline-none focus:border-purple-500 transition-colors"
                    placeholder="أدخل كلمة المرور"
                  />
                </motion.div>
              )}

              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    جاري التحميل...
                  </>
                ) : isAdmin ? (
                  "دخول لوحة التحكم"
                ) : isLogin ? (
                  "تسجيل الدخول"
                ) : (
                  "إنشاء حساب"
                )}
              </motion.button>
            </form>

            {!isAdmin && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-6 text-center space-y-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    setIsLogin(!isLogin);
                    setError("");
                    setBanInfo(null);
                  }}
                  className="text-purple-400 hover:text-purple-300 transition-colors block w-full"
                >
                  {isLogin
                    ? "ليس لديك حساب؟ سجل الآن"
                    : "لديك حساب؟ سجل دخول"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    localStorage.clear();
                    setError("");
                    setBanInfo(null);
                    setUsername("");
                    setDiscordId("");
                    setPassword("");
                    alert(
                      "تم مسح جميع البيانات المحفوظة محلياً",
                    );
                  }}
                  className="text-xs text-gray-500 hover:text-gray-400 transition-colors"
                >
                  مسح البيانات المحفوظة
                </button>
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Floating decorative elements */}
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="absolute -top-10 -left-10 w-20 h-20 bg-purple-500/20 rounded-full blur-xl"
        />
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="absolute -bottom-10 -right-10 w-32 h-32 bg-pink-500/20 rounded-full blur-xl"
        />
      </motion.div>
    </div>
  );
}