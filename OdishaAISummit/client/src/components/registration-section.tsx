import { useState } from "react";
import { motion } from "framer-motion";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertRegistrationSchema, type InsertRegistration } from "@shared/schema";

export default function RegistrationSection() {
  const [dietaryPreferences, setDietaryPreferences] = useState<string[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<InsertRegistration>({
    resolver: zodResolver(insertRegistrationSchema),
    defaultValues: {
      dietaryPreferences: [],
    },
  });

  const registrationMutation = useMutation({
    mutationFn: async (data: InsertRegistration) => {
      const response = await apiRequest("POST", "/api/registrations", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Registration Successful!",
        description: "Welcome to the Odisha AI Summit. Check your email for confirmation.",
      });
      reset();
      setDietaryPreferences([]);
      queryClient.invalidateQueries({ queryKey: ["/api/registrations"] });
    },
    onError: (error: any) => {
      toast({
        title: "Registration Failed",
        description: error.message || "Please try again later.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertRegistration) => {
    registrationMutation.mutate({
      ...data,
      registrationType: "general", // Default value since field is hidden
      dietaryPreferences,
    });
  };

  const handleDietaryChange = (preference: string, checked: boolean) => {
    const newPreferences = checked
      ? [...dietaryPreferences, preference]
      : dietaryPreferences.filter((p) => p !== preference);
    
    setDietaryPreferences(newPreferences);
    setValue("dietaryPreferences", newPreferences);
  };

  const registrationTypes = [
    { value: "early-bird", label: "Early Bird - ₹5,999", price: 5999 },
    { value: "student", label: "Student - ₹2,999", price: 2999 },
    { value: "academic", label: "Academic - ₹4,999", price: 4999 },
    { value: "corporate", label: "Corporate - ₹8,999", price: 8999 },
  ];

  const dietaryOptions = ["Vegetarian", "Vegan", "Jain", "No Preference"];

  return (
    <section id="registration" className="py-12 sm:py-20 bg-gradient-to-r from-odisha-green-900 via-slate-900 to-odisha-gold-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 sm:mb-12">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-3xl sm:text-4xl md:text-5xl font-poppins font-bold mb-6"
          >
            Register Now
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg sm:text-xl text-gray-300"
          >
            Secure your spot at Odisha's premier AI conference
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <Card className="bg-slate-800/80 backdrop-blur-md border-slate-600">
            <CardHeader>
              <CardTitle className="text-xl sm:text-2xl font-poppins font-bold text-center text-white">
                Event Registration
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-6">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 sm:space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div>
                    <Label htmlFor="firstName" className="text-gray-300 text-sm sm:text-base">
                      First Name *
                    </Label>
                    <Input
                      id="firstName"
                      {...register("firstName")}
                      className="bg-slate-700 border-slate-600 text-white placeholder-gray-400 focus:border-odisha-gold-500 text-sm sm:text-base"
                      placeholder="Enter your first name"
                      data-testid="input-first-name"
                    />
                    {errors.firstName && (
                      <p className="text-red-400 text-xs sm:text-sm mt-1">{errors.firstName.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="lastName" className="text-gray-300 text-sm sm:text-base">
                      Last Name *
                    </Label>
                    <Input
                      id="lastName"
                      {...register("lastName")}
                      className="bg-slate-700 border-slate-600 text-white placeholder-gray-400 focus:border-odisha-gold-500 text-sm sm:text-base"
                      placeholder="Enter your last name"
                      data-testid="input-last-name"
                    />
                    {errors.lastName && (
                      <p className="text-red-400 text-xs sm:text-sm mt-1">{errors.lastName.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <Label htmlFor="email" className="text-gray-300">
                    Email Address *
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    {...register("email")}
                    className="bg-slate-700 border-slate-600 text-white placeholder-gray-400 focus:border-odisha-gold-500"
                    placeholder="your.email@example.com"
                    data-testid="input-email"
                  />
                  {errors.email && (
                    <p className="text-red-400 text-sm mt-1">{errors.email.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="organization" className="text-gray-300">
                    Organization *
                  </Label>
                  <Input
                    id="organization"
                    {...register("organization")}
                    className="bg-slate-700 border-slate-600 text-white placeholder-gray-400 focus:border-odisha-gold-500"
                    placeholder="Your company or institution"
                    data-testid="input-organization"
                  />
                  {errors.organization && (
                    <p className="text-red-400 text-sm mt-1">{errors.organization.message}</p>
                  )}
                </div>

                {/* Registration Type field - hidden for now */}
                {false && (
                  <div>
                    <Label htmlFor="registrationType" className="text-gray-300">
                      Registration Type *
                    </Label>
                    <Select onValueChange={(value) => setValue("registrationType", value)}>
                      <SelectTrigger
                        className="bg-slate-700 border-slate-600 text-white focus:border-odisha-gold-500"
                        data-testid="select-registration-type"
                      >
                        <SelectValue placeholder="Select registration type" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-700 border-slate-600">
                        {registrationTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value} className="text-white">
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.registrationType && (
                      <p className="text-red-400 text-sm mt-1">{errors.registrationType?.message}</p>
                    )}
                  </div>
                )}

                <div>
                  <Label className="text-gray-300 mb-3 block">Dietary Preferences</Label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {dietaryOptions.map((option) => (
                      <label
                        key={option}
                        className="flex items-center text-gray-300 cursor-pointer"
                      >
                        <Checkbox
                          checked={dietaryPreferences.includes(option)}
                          onCheckedChange={(checked) =>
                            handleDietaryChange(option, checked as boolean)
                          }
                          className="mr-2 border-slate-600 data-[state=checked]:bg-odisha-gold-500"
                          data-testid={`checkbox-dietary-${option.toLowerCase().replace(' ', '-')}`}
                        />
                        {option}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="text-center pt-6">
                  <Button
                    type="submit"
                    disabled={registrationMutation.isPending}
                    className="bg-gradient-to-r from-odisha-gold-600 to-odisha-gold-500 hover:from-odisha-gold-700 hover:to-odisha-gold-600 text-white px-12 py-4 rounded-lg font-semibold text-lg transition-all duration-300 hover:scale-105 hover:shadow-xl glow-effect disabled:opacity-50 disabled:cursor-not-allowed"
                    data-testid="button-complete-registration"
                  >
                    {registrationMutation.isPending ? "Processing..." : "Complete Registration"}
                  </Button>
                  <p className="text-sm text-gray-400 mt-4">
                    By registering, you agree to our terms and conditions
                  </p>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}
