
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import api from "@/lib/api";
import toast from "react-hot-toast";
import { AxiosError } from "axios";
import { Eye, EyeOff, Loader2 } from "lucide-react";

export default function Home() {

    const router = useRouter();

    // Login states
    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");

    // UI states
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    // ==========================================
    // HANDLE LOGIN
    // ==========================================

    async function handleLogin(e: React.FormEvent<HTMLFormElement>) {

        e.preventDefault();

        // 1. Validate inputs
        if (!identifier.trim() || !password) {
            toast.error("Please enter your username, phone number or email and password");
            return;
        }

        try {

            setIsLoading(true);

            // 2. Send login request
            const response = await api.post("api/user/auth", {
                identifier: identifier.trim(),
                password,
            });

            // 3. Get user details
            const user = response.data.user;

            if (!user) {
                toast.error("Invalid login response");
                return;
            }

            // 4. Check user roles
            const roles: string[] = user.roles ?? [];

            const isAdmin = roles.some((role: string) =>
                ["ADMIN", "SUPER ADMIN"].includes(
                    role.trim().toUpperCase()
                )
            );

            // 5. Authorization
            if (!isAdmin) {
                toast.error(
                    "You are not authorized to access the admin panel"
                );
                return;
            }

            // 6. Login successful
            toast.success("Login successful!");

            router.replace("/dashboard");

        } catch (error) {

            console.error("Login Error:", error);

            const axiosError = error as AxiosError<{
                message?: string;
            }>;

            const message =
                axiosError.response?.data?.message ||
                "Unable to login. Please try again.";

            toast.error(message);

        } finally {

            setIsLoading(false);

        }

    }

    // ==========================================
    // UI
    // ==========================================

    return (

        <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 font-sans dark:bg-black">

            <Card className="w-full max-w-[400px]">

                <CardHeader className="space-y-1">

                    <h3 className="text-lg font-semibold leading-none">
                        Fuel Station ERP
                    </h3>

                    <p className="text-sm text-muted-foreground">
                        Admin Portal
                    </p>

                    {/* <p className="text-sm text-muted-foreground">
                        Enter your username, phone number or email
                        and password to sign in.
                    </p> */}

                </CardHeader>

                <form onSubmit={handleLogin}>

                    <CardContent className="flex flex-col gap-6">

                        {/* Username / Phone / Email */}

                        <div className="grid gap-2">

                            <Label htmlFor="identifier">
                                Username / Phone / Email
                            </Label>

                            <Input
                                id="identifier"
                                type="text"
                                placeholder="Enter username, phone or email"
                                autoComplete="username"
                                required
                                value={identifier}
                                onChange={(e) =>
                                    setIdentifier(e.target.value)
                                }
                                disabled={isLoading}
                            />

                        </div>

                        {/* Password */}

                        <div className="grid gap-2">

                            <Label htmlFor="password">
                                Password
                            </Label>

                            <div className="relative">

                                <Input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    required
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    disabled={isLoading}
                                    className="pr-10"
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                    disabled={isLoading}
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-4 w-4" />
                                    ) : (
                                        <Eye className="h-4 w-4" />
                                    )}
                                </button>

                            </div>

                        </div>

                    </CardContent>

                    <CardFooter className="flex-col gap-3">

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={isLoading}
                        >

                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Signing in...
                                </>
                            ) : (
                                "Login"
                            )}

                        </Button>

                    </CardFooter>

                </form>

            </Card>

        </div>

    );

}
