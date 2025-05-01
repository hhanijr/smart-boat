import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm, FormProvider } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { LatLng } from 'leaflet';
import { MapPin, Mail, Phone, User, Briefcase, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { volunteerApi } from '../services/api';
import GlassCard from '../components/forms/GlassCard';
import FormInput from '../components/forms/FormInput';
import FormSelect from '../components/forms/FormSelect';
import FormCheckbox from '../components/forms/FormCheckbox';
import FormTextarea from '../components/forms/FormTextarea';
import GradientButton from '../components/forms/GradientButton';

interface LocationPickerProps {
  onLocationSelect: (location: LatLng) => void;
}

const LocationPicker = ({ onLocationSelect }: LocationPickerProps) => {
  useMapEvents({
    click: (e) => {
      onLocationSelect(e.latlng);
    },
  });
  return null;
};

const phoneRegExp = /^(\+?\d{1,4}[-. ]?)?\(?\d{1,3}\)?[-. ]?\d{1,4}[-. ]?\d{1,4}[-. ]?\d{1,9}$/;

const schema = yup.object().shape({
  name: yup.string()
    .required('الاسم مطلوب')
    .min(2, 'يجب أن يكون الاسم أكثر من حرفين')
    .max(50, 'يجب أن يكون الاسم أقل من 50 حرفاً'),
  email: yup.string()
    .required('البريد الإلكتروني مطلوب')
    .email('يرجى إدخال بريد إلكتروني صحيح'),
  phone: yup.string()
    .required('رقم الهاتف مطلوب')
    .matches(phoneRegExp, 'يرجى إدخال رقم هاتف صحيح'),
  type: yup.string()
    .required('يرجى اختيار نوع التطوع')
    .oneOf(['vet', 'engineer', 'general'], 'يرجى اختيار نوع تطوع صحيح'),
  experience: yup.string()
    .when('type', {
      is: (type: string) => type === 'vet' || type === 'engineer',
      then: () => yup.string()
        .required('الخبرة مطلوبة')
        .min(50, 'يرجى تقديم المزيد من التفاصيل عن خبرتك')
        .max(1000, 'وصف الخبرة طويل جداً')
    }),
  availability: yup.string()
    .required('يرجى تحديد مدى تواجدك'),
  terms: yup.boolean()
    .oneOf([true], 'يجب الموافقة على الشروط والأحكام'),
  clinic: yup.object()
    .when('type', {
      is: 'vet',
      then: () => yup.object({
        location: yup.object({
          type: yup.string().oneOf(['Point']).required(),
          coordinates: yup.array()
            .of(yup.number().required())
            .length(2)
            .required('موقع العيادة مطلوب')
        }).required()
      }),
      otherwise: () => yup.object().optional()
    })
});

const VolunteerPage = () => {
  const { t } = useTranslation();
  const [clinicLocation, setClinicLocation] = useState<LatLng | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkingEmail, setCheckingEmail] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const methods = useForm({
    resolver: yupResolver(schema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      type: '',
      experience: '',
      availability: '',
      terms: false
    }
  });

  // Add email validation
  const validateEmail = async (email: string) => {
    try {
      setCheckingEmail(true);
      const response = await volunteerApi.checkEmail(email);
      if (response.data.exists) {
        methods.setError('email', {
          type: 'manual',
          message: 'هذا البريد الإلكتروني مسجل بالفعل. يرجى استخدام بريد إلكتروني آخر أو تسجيل الدخول إذا كنت قد تقدمت بطلب من قبل.'
        });
      }
    } catch (err) {
      console.error('Error checking email:', err);
    } finally {
      setCheckingEmail(false);
    }
  };

  // Add email change handler
  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const email = e.target.value;
    if (email && email.includes('@')) {
      validateEmail(email);
    }
  };

  // Track form errors
  useEffect(() => {
    const subscription = methods.watch((value, { name, type }) => {
      if (name) {
        const error = methods.formState.errors[name];
        setFormErrors(prev => ({
          ...prev,
          [name]: error?.message || ''
        }));
      }
    });
    return () => subscription.unsubscribe();
  }, [methods.watch, methods.formState.errors]);

  const onSubmit = async (data: any) => {
    try {
      setSubmitting(true);
      setError(null);

      // Validate clinic location for vets
      if (data.type === 'vet' && !clinicLocation) {
        setError('يرجى تحديد موقع العيادة على الخريطة');
        setSubmitting(false);
        return;
      }

      const formData = {
        ...data,
        status: 'pending',
        // Only include clinic data for vets
        ...(data.type === 'vet' ? {
          clinic: {
            location: {
              type: 'Point',
              coordinates: [clinicLocation!.lng, clinicLocation!.lat]
            }
          }
        } : {}),
        createdAt: new Date()
      };

      await volunteerApi.apply(formData);
      setSubmitted(true);
    } catch (err) {
      console.error('Submission error:', err);
      setError(err instanceof Error ? err.message : 'فشل في تقديم الطلب');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="pt-16 min-h-screen bg-gradient-to-b from-primary-50 to-ocean-50 flex items-center justify-center px-4">
        <GlassCard className="max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 bg-success-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-8 h-8 text-success-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">{t('volunteer.thankYou')}</h2>
          <p className="text-gray-600 mb-6">{t('volunteer.applicationReceived')}</p>
          <GradientButton onClick={() => setSubmitted(false)} variant="ocean" fullWidth>
            تقديم طلب آخر
          </GradientButton>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="pt-16">
      {/* Hero Section */}
      <section 
        className="relative h-[60vh] bg-cover bg-center flex items-center overflow-hidden" 
        style={{
          backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(https://images.pexels.com/photos/3952240/pexels-photo-3952240.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2)'
        }}
      >
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary-500/20 rounded-full blur-3xl animate-pulse-glow"></div>
          <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-ocean-500/20 rounded-full blur-3xl animate-float"></div>
        </div>

        <div className="container mx-auto px-4 text-white relative">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">{t('volunteer.title')}</h1>
          <p className="text-xl max-w-2xl">{t('volunteer.subtitle')}</p>
        </div>
      </section>

      {/* Application Form */}
      <section className="py-16 bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <FormProvider {...methods}>
              <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-8">
                <GlassCard className="p-8">
                  <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-8">{t('volunteer.formTitle')}</h2>

                  {error && (
                    <div className="mb-6 p-4 bg-error-50 border-l-4 border-error-500 text-error-700 flex items-start">
                      <AlertCircle size={20} className="mr-2 flex-shrink-0 mt-0.5" />
                      <p>{error}</p>
                    </div>
                  )}

                  <div className="space-y-8">
                    {/* Personal Information */}
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold text-gray-800 dark:text-white flex items-center">
                        <User size={20} className="mr-2 text-primary-600" />
                        {t('volunteer.personalInfo')}
                      </h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormInput
                          name="name"
                          label={t('volunteer.name')}
                          placeholder="أحمد محمد"
                          icon={<User size={20} />}
                          error={formErrors.name}
                        />
                        <FormInput
                          name="email"
                          type="email"
                          label={t('volunteer.email')}
                          placeholder="ahmed@example.com"
                          icon={<Mail size={20} />}
                          onChange={handleEmailChange}
                          disabled={checkingEmail}
                          error={formErrors.email}
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormInput
                          name="phone"
                          label={t('volunteer.phone')}
                          placeholder="+966 50 123 4567"
                          icon={<Phone size={20} />}
                          error={formErrors.phone}
                        />
                        <FormSelect
                          name="type"
                          label={t('volunteer.volunteerType')}
                          options={[
                            { value: 'vet', label: t('volunteer.typeVet') },
                            { value: 'engineer', label: t('volunteer.typeEngineer') },
                            { value: 'general', label: t('volunteer.typeGeneral') }
                          ]}
                          icon={<Briefcase size={20} />}
                          error={formErrors.type}
                        />
                      </div>
                    </div>

                    {/* Conditional Sections */}
                    {methods.watch('type') === 'vet' && (
                      <div className="space-y-6">
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-white flex items-center">
                          <MapPin size={20} className="mr-2 text-primary-600" />
                          {t('volunteer.locationTitle')}
                        </h3>
                        
                        <div className="h-[300px] rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                          <MapContainer
                            center={[24.7136, 46.6753]} // Default to Riyadh
                            zoom={13}
                            style={{ height: '100%', width: '100%' }}
                          >
                            <TileLayer
                              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            />
                            <LocationPicker onLocationSelect={setClinicLocation} />
                            {clinicLocation && (
                              <Marker position={clinicLocation} />
                            )}
                          </MapContainer>
                        </div>
                        
                        {clinicLocation && (
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            الموقع المحدد: {clinicLocation.lat.toFixed(6)}, {clinicLocation.lng.toFixed(6)}
                          </p>
                        )}
                        {formErrors.clinic && (
                          <p className="text-sm text-error-500">{formErrors.clinic}</p>
                        )}
                      </div>
                    )}

                    {(methods.watch('type') === 'vet' || methods.watch('type') === 'engineer') && (
                      <div className="space-y-6">
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-white flex items-center">
                          <Briefcase size={20} className="mr-2 text-primary-600" />
                          الخبرة المهنية
                        </h3>
                        
                        <FormTextarea
                          name="experience"
                          label="أخبرنا عن خبرتك المهنية"
                          placeholder="يرجى وصف خبرتك ومؤهلاتك وأي شهادات ذات صلة..."
                          error={formErrors.experience}
                        />
                      </div>
                    )}

                    {/* Availability */}
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold text-gray-800 dark:text-white">مدى التواجد</h3>
                      <FormSelect
                        name="availability"
                        label="متى تكون متاحاً؟"
                        options={[
                          { value: 'weekdays', label: 'أيام الأسبوع' },
                          { value: 'weekends', label: 'عطلات نهاية الأسبوع' },
                          { value: 'evenings', label: 'المساء' },
                          { value: 'flexible', label: 'مرن' }
                        ]}
                        error={formErrors.availability}
                      />
                    </div>

                    {/* Terms and Submit */}
                    <div className="space-y-6">
                      <FormCheckbox
                        name="terms"
                        label={t('volunteer.termsAgree')}
                        error={formErrors.terms}
                      />

                      <GradientButton
                        type="submit"
                        fullWidth
                        disabled={submitting || !methods.formState.isValid || checkingEmail}
                        className={`
                          relative
                          w-full
                          py-3
                          px-6
                          ${methods.formState.isValid ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-400'}
                          text-white
                          font-semibold
                          rounded-lg
                          shadow-lg
                          transition-all
                          duration-300
                          transform
                          hover:scale-105
                          focus:outline-none
                          focus:ring-2
                          focus:ring-blue-500
                          focus:ring-offset-2
                          disabled:opacity-50
                          disabled:cursor-not-allowed
                          group
                        `}
                      >
                        <span className="relative z-10">
                          {submitting ? 'جاري الإرسال...' : 
                           checkingEmail ? 'جاري التحقق من البريد...' :
                           !methods.formState.isValid ? 'يرجى إكمال جميع الحقول المطلوبة' :
                           'تسجيل'}
                        </span>
                        {methods.formState.isValid && (
                          <div className="
                            absolute inset-0 
                            bg-white/20 
                            opacity-0 
                            group-hover:opacity-100 
                            transition-opacity 
                            duration-300
                            rounded-lg
                          "></div>
                        )}
                      </GradientButton>

                      {/* Display form errors summary */}
                      {Object.keys(methods.formState.errors).length > 0 && (
                        <div className="mt-4 p-4 bg-error-50 border-l-4 border-error-500 text-error-700">
                          <h4 className="font-semibold mb-2">يرجى تصحيح الأخطاء التالية:</h4>
                          <ul className="list-disc list-inside">
                            {Object.entries(methods.formState.errors).map(([field, error]) => (
                              <li key={field}>
                                {error.message}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </GlassCard>
              </form>
            </FormProvider>
          </div>
        </div>
      </section>
    </div>
  );
};

export default VolunteerPage;