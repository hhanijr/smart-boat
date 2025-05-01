  <button
    type="submit"
    disabled={isSubmitting}
    className={`
      relative
      w-full
      py-3
      px-6
      bg-blue-600
      text-white
      font-semibold
      rounded-lg
      shadow-lg
      transition-all
      duration-300
      transform
      hover:scale-105
      hover:bg-blue-700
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
      {isSubmitting ? 'جاري الإرسال...' : 'تسجيل'}
    </span>
    <div className="
      absolute inset-0 
      bg-white/20 
      opacity-0 
      group-hover:opacity-100 
      transition-opacity 
      duration-300
      rounded-lg
    "></div>
  </button> 