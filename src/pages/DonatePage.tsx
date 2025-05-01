import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm, FormProvider } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { DollarSign, CreditCard, Mail, User, MessageSquare, AlertCircle, Calendar, Lock } from 'lucide-react';
import GlassCard from '../components/forms/GlassCard';
import FormInput from '../components/forms/FormInput';
import FormTextarea from '../components/forms/FormTextarea';
import GradientButton from '../components/forms/GradientButton';

const schema = yup.object().shape({
  amount: yup.number()
    .required('Please select or enter an amount')
    .min(1, 'Amount must be at least 1')
    .max(100000, 'Amount cannot exceed 100,000'),
  name: yup.string()
    .required('Name is required')
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name must be less than 50 characters'),
  email: yup.string()
    .required('Email is required')
    .email('Please enter a valid email address'),
  cardNumber: yup.string()
    .required('Card number is required')
    .matches(/^\d{16}$/, 'Please enter a valid card number'),
  expiryDate: yup.string()
    .required('Expiry date is required')
    .matches(/^(0[1-9]|1[0-2])\/([0-9]{2})$/, 'Please enter a valid expiry date (MM/YY)'),
  cvv: yup.string()
    .required('CVV is required')
    .matches(/^\d{3,4}$/, 'Please enter a valid CVV'),
  message: yup.string()
    .max(500, 'Message cannot exceed 500 characters')
});

const DonatePage = () => {
  const { t } = useTranslation();
  const [amount, setAmount] = useState('');
  const [customAmount, setCustomAmount] = useState('');
  const [paymentType, setPaymentType] = useState('one-time');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const predefinedAmounts = ['10', '25', '50', '100'];

  const methods = useForm({
    resolver: yupResolver(schema),
    mode: 'onChange',
    defaultValues: {
      amount: '',
      name: '',
      email: '',
      cardNumber: '',
      expiryDate: '',
      cvv: '',
      message: ''
    }
  });

  const handleAmountSelect = (value: string) => {
    setAmount(value);
    setCustomAmount('');
    methods.setValue('amount', parseFloat(value), { shouldValidate: true });
  };

  const handleCustomAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (/^\d*\.?\d*$/.test(value)) {
      setCustomAmount(value);
      setAmount('custom');
      methods.setValue('amount', value ? parseFloat(value) : 0, { shouldValidate: true });
    }
  };

  const onSubmit = async (data: any) => {
    try {
      setSubmitting(true);
      await new Promise(resolve => setTimeout(resolve, 1500));
      console.log('Donation data:', {
        ...data,
        amount: amount === 'custom' ? parseFloat(customAmount) : parseFloat(amount),
        paymentType
      });
      setSubmitted(true);
    } catch (error) {
      console.error('Donation error:', error);
      methods.setError('root', {
        type: 'manual',
        message: 'Failed to process donation. Please try again.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="pt-16 min-h-screen bg-gradient-to-b from-primary-50 to-ocean-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center px-4">
        <GlassCard className="max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 bg-success-100 dark:bg-success-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
            <DollarSign className="w-8 h-8 text-success-600 dark:text-success-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">{t('donate.thankYou')}</h2>
          <p className="text-gray-600 dark:text-gray-300 mb-6">{t('donate.donationReceived')}</p>
          <GradientButton onClick={() => setSubmitted(false)} variant="primary" fullWidth>
            Make Another Donation
          </GradientButton>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="pt-16">
      {/* Hero Section */}
      <section 
        className="relative h-[60vh] bg-cover bg-center flex items-center" 
        style={{
          backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(https://images.pexels.com/photos/3100361/pexels-photo-3100361.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2)'
        }}
      >
        <div className="container mx-auto px-4 text-white">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">{t('donate.title')}</h1>
          <p className="text-xl max-w-2xl">{t('donate.subtitle')}</p>
        </div>
      </section>

      {/* Impact Section */}
      <section className="py-16 bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800 dark:text-white">{t('donate.impactTitle')}</h2>
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">{t('donate.impactText')}</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="p-6 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                <DollarSign className="w-8 h-8 text-primary-600 dark:text-primary-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2 text-gray-800 dark:text-white">Equipment</h3>
                <p className="text-gray-600 dark:text-gray-300">Fund new cleanup technology and maintenance</p>
              </div>
              <div className="p-6 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                <User className="w-8 h-8 text-primary-600 dark:text-primary-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2 text-gray-800 dark:text-white">Training</h3>
                <p className="text-gray-600 dark:text-gray-300">Support volunteer training programs</p>
              </div>
              <div className="p-6 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                <MessageSquare className="w-8 h-8 text-primary-600 dark:text-primary-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2 text-gray-800 dark:text-white">Education</h3>
                <p className="text-gray-600 dark:text-gray-300">Spread awareness about ocean conservation</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Donation Form */}
      <section className="py-16 bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <FormProvider {...methods}>
              <form onSubmit={methods.handleSubmit(onSubmit)}>
                <GlassCard className="p-8">
                  <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-8">{t('donate.donationOptions')}</h3>

                  {methods.formState.errors.root && (
                    <div className="mb-6 p-4 bg-error-50 dark:bg-error-900/20 border-l-4 border-error-500 text-error-700 dark:text-error-200 flex items-start">
                      <AlertCircle size={20} className="mr-2 flex-shrink-0 mt-0.5" />
                      <p>{methods.formState.errors.root.message}</p>
                    </div>
                  )}
                  
                  {/* Payment Type */}
                  <div className="mb-8">
                    <div className="flex space-x-4">
                      <button
                        type="button"
                        onClick={() => setPaymentType('one-time')}
                        className={`flex-1 py-3 px-4 rounded-md border ${
                          paymentType === 'one-time'
                            ? 'bg-primary-50 dark:bg-primary-900/50 border-primary-500 dark:border-primary-400 text-primary-700 dark:text-primary-300'
                            : 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                        }`}
                      >
                        {t('donate.oneTime')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentType('monthly')}
                        className={`flex-1 py-3 px-4 rounded-md border ${
                          paymentType === 'monthly'
                            ? 'bg-primary-50 dark:bg-primary-900/50 border-primary-500 dark:border-primary-400 text-primary-700 dark:text-primary-300'
                            : 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                        }`}
                      >
                        {t('donate.monthly')}
                      </button>
                    </div>
                  </div>

                  {/* Amount Selection */}
                  <div className="mb-8">
                    <label htmlFor="amount" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Select Amount
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      {predefinedAmounts.map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => handleAmountSelect(value)}
                          className={`py-3 px-4 rounded-md border ${
                            amount === value
                              ? 'bg-primary-50 dark:bg-primary-900/50 border-primary-500 dark:border-primary-400 text-primary-700 dark:text-primary-300'
                              : 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                          }`}
                        >
                          ${value}
                        </button>
                      ))}
                    </div>
                    <div className="relative">
                      <input
                        id="amount"
                        type="text"
                        name="amount"
                        value={customAmount}
                        onChange={handleCustomAmountChange}
                        placeholder="Enter custom amount"
                        autoComplete="transaction-amount"
                        className="w-full pl-8 pr-4 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-primary-500/20 dark:focus:ring-primary-400/20 focus:border-primary-500 dark:focus:border-primary-400 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                      />
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400">
                        $
                      </span>
                    </div>
                    {methods.formState.errors.amount && (
                      <p className="mt-1 text-sm text-rescue-600 dark:text-rescue-400">
                        {methods.formState.errors.amount.message}
                      </p>
                    )}
                  </div>

                  {/* Donor Information */}
                  <div className="space-y-6 mb-8">
                    <h4 className="text-lg font-semibold text-gray-800 dark:text-white">Donor Information</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormInput
                        name="name"
                        label="Full Name"
                        placeholder="John Doe"
                        icon={<User size={20} />}
                      />
                      <FormInput
                        name="email"
                        type="email"
                        label="Email"
                        placeholder="john@example.com"
                        icon={<Mail size={20} />}
                      />
                    </div>
                  </div>

                  {/* Payment Information */}
                  <div className="space-y-6 mb-8">
                    <h4 className="text-lg font-semibold text-gray-800 dark:text-white">Payment Information</h4>
                    <FormInput
                      name="cardNumber"
                      label="Card Number"
                      placeholder="1234 5678 9012 3456"
                      icon={<CreditCard size={20} />}
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <FormInput
                        name="expiryDate"
                        label="Expiry Date"
                        placeholder="MM/YY"
                        icon={<Calendar size={20} />}
                      />
                      <FormInput
                        name="cvv"
                        label="CVV"
                        placeholder="123"
                        icon={<Lock size={20} />}
                      />
                    </div>
                  </div>

                  {/* Message */}
                  <div className="mb-8">
                    <FormTextarea
                      name="message"
                      label="Message (Optional)"
                      placeholder="Leave a message with your donation..."
                      rows={4}
                    />
                  </div>

                  <GradientButton
                    type="submit"
                    fullWidth
                    disabled={submitting || !methods.formState.isValid}
                  >
                    {submitting ? (
                      <div className="flex items-center justify-center">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                        Processing...
                      </div>
                    ) : (
                      t('donate.processDonation')
                    )}
                  </GradientButton>
                </GlassCard>
              </form>
            </FormProvider>
          </div>
        </div>
      </section>
    </div>
  );
};

export default DonatePage;