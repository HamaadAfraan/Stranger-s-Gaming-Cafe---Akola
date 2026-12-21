import React, { useEffect, useState } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import BookingAvailability from './Booking/BookingAvailability';
import BookingPayment from './Booking/BookingPayment';
import { auth, db } from '../firebase';
import {
  setDoc,
  doc,
  getDoc,
  updateDoc,
  serverTimestamp
} from 'firebase/firestore';

const getTodayDateString = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const maxCapacities = {
  'PS5_55" VIP': 2,
  'PS5_43" Standard': 2,
  PS4: 1,
  'Simulator_Car': 2,
  'Simulator_Truck': 1,
  PC: 2,
};

const stations = [
  {
    id: 'PS5',
    name: 'PlayStation 5 Console',
    hasScreens: true,
    screens: ['55" VIP', '43" Standard'],
    multiplayer: true,
    rates: {
      '55" VIP': {
        '1 Player': { min30: 100, hr1: 180 },
        '2 Players': { min30: 160, hr1: 250 },
        '3 Players': { min30: 240, hr1: 330 },
        '4 Players': { min30: 280, hr1: 400 },
      },
      '43" Standard': {
        '1 Player': { min30: 80, hr1: 150 },
        '2 Players': { min30: 120, hr1: 200 },
        '3 Players': { min30: 180, hr1: 300 },
      },
    },
  },
  {
    id: 'PS4',
    name: 'PlayStation 4 Console',
    hasScreens: false,
    multiplayer: true,
    rates: {
      '1 Player': { min30: 50, hr1: 100 },
      '2 Players': { min30: 100, hr1: 160 },
      '3 Players': { min30: 150, hr1: 250 },
      '4 Players': { min30: 200, hr1: 320 },
    },
  },
  {
    id: 'Simulator',
    name: 'Racing Simulator Pro',
    hasScreens: true,
    screens: ['Car', 'Truck'],
    multiplayer: false,
    rates: {
      min10: 70,
      min30: 150,
      hr1: 250,
    },
  },
  {
    id: 'PC',
    name: 'Esports PC Gaming Arena',
    hasScreens: false,
    multiplayer: false,
    rates: {
      min30: 80,
      hr1: 150,
    },
  },
];

const minutesToTimeString = (totalMinutes) => {
  let hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const modifier = hours >= 12 ? 'PM' : 'AM';

  if (hours > 12) hours -= 12;
  if (hours === 0) hours = 12;

  const strMins = mins < 10 ? `0${mins}` : mins;
  const strHours = hours < 10 ? `0${hours}` : hours;

  return `${strHours}:${strMins} ${modifier}`;
};

const formatDurationText = (totalMinutes) => {
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;

  if (hours === 0) return `${mins} min`;
  if (mins === 0) return `${hours} hr`;

  return `${hours} hr ${mins} min`;
};

const calculateBookingPrice = ({
  stations,
  selectedCategory,
  selectedScreen,
  selectedTeam,
  selectedGame,
  startTime,
  endTime,
}) => {
  if (startTime === null || endTime === null) return 0;

  const totalMinutes = endTime - startTime;

  if (selectedCategory === 'PS5' && selectedGame === 'GTA 6') {
    const isVIP = selectedScreen === '55" VIP';
    const base3HourPrice = isVIP ? 500 : 400;
    const hourlyExtraRate = isVIP ? 180 : 150;
    const halfHourExtraRate = isVIP ? 100 : 80;

    if (totalMinutes > 0 && totalMinutes % 180 === 0) {
      const blocksOf3Hours = totalMinutes / 180;
      return blocksOf3Hours * base3HourPrice;
    }

    if (totalMinutes > 180) {
      const remainderMins = totalMinutes % 180;
      const baseBlocksPrice = Math.floor(totalMinutes / 180) * base3HourPrice;

      const extraHours = Math.floor(remainderMins / 60);
      const remainingMins = remainderMins % 60;

      let extraCost = extraHours * hourlyExtraRate;
      if (remainingMins === 30) {
        extraCost += halfHourExtraRate;
      }
      return baseBlocksPrice + extraCost;
    }

    const fullHours = Math.floor(totalMinutes / 60);
    const remainingMins = totalMinutes % 60;

    let price = fullHours * hourlyExtraRate;
    if (remainingMins === 30) price += halfHourExtraRate;
    return price;
  }

  const currentStation = stations.find((s) => s.id === selectedCategory);
  if (!currentStation) return 0;

  let rateObj = null;

  if (selectedCategory === 'PS5') {
    rateObj = currentStation.rates[selectedScreen]?.[selectedTeam] || null;
  } else if (selectedCategory === 'PS4') {
    rateObj = currentStation.rates[selectedTeam] || null;
  } else {
    rateObj = currentStation.rates;
  }

  if (!rateObj) return 0;

  if (selectedCategory === 'Simulator' && totalMinutes === 10) {
    return rateObj.min10 || 50;
  }

  const fullHours = Math.floor(totalMinutes / 60);
  const remainingMins = totalMinutes % 60;

  let totalPrice = fullHours * rateObj.hr1;

  if (remainingMins === 30) {
    totalPrice += rateObj.min30;
  }

  return totalPrice;
};

export const BookingModal = ({
  isOpen,
  onClose,
  bookedSlots = [],
  onBookingCreated,
}) => {
  // Saare hooks hamesha top-level par hone chahiye
  const [bookingDate, setBookingDate] = useState(getTodayDateString());
  const [selectedCategory, setSelectedCategory] = useState('PS5');
  const [selectedScreen, setSelectedScreen] = useState('55" VIP');
  const [selectedTeam, setSelectedTeam] = useState('1 Player');
  const [selectedGame, setSelectedGame] = useState('Standard');

  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);
  const [showEndPicker, setShowEndPicker] = useState(false);

  const [paymentStep, setPaymentStep] = useState(1);

  const [userGamerPoints, setUserGamerPoints] = useState(0);
  const [userRedeemableDiamonds, setUserRedeemableDiamonds] = useState(0);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    utr: '',
  });

  const [confirmedBookingDetails, setConfirmedBookingDetails] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [currentMinutes, setCurrentMinutes] = useState(() => {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  });

  // Agar page reload ho gaya ho to pending booking recover karein
  useEffect(() => {
    const recoverPendingBooking = async () => {
      try {
        const rawPending = localStorage.getItem('pending_rzp_booking');
        if (!rawPending) return;

        const pendingData = JSON.parse(rawPending);
        if (!pendingData?.id) return;

        const bookingRef = doc(db, 'bookings', pendingData.id);
        const existingSnap = await getDoc(bookingRef);

        if (!existingSnap.exists()) {
          await setDoc(
            bookingRef,
            {
              ...pendingData,
              utr: pendingData.utr || 'RECOVERED_AFTER_RELOAD',
              createdAt: serverTimestamp(),
            },
            { merge: true }
          );

          if (pendingData.user_id) {
            const profileRef = doc(db, 'profiles', pendingData.user_id);
            const profileSnap = await getDoc(profileRef);
            if (profileSnap.exists()) {
              const pData = profileSnap.data();
              const roundAmt = (val) => Math.round((Number(val) || 0) * 100) / 100;
              const currPoints = parseInt(pData.gamer_points, 10) || 0;
              const currDiamonds = parseFloat(pData.redeemable_diamonds) || 0;
              const priceNum = Number(pendingData.price) || 0;

              await updateDoc(profileRef, {
                gamer_points: currPoints + Math.floor(priceNum / 10),
                redeemable_diamonds: roundAmt(currDiamonds + priceNum * 0.05),
                updated_at: new Date().toISOString(),
              });
            }
          }

          if (typeof onBookingCreated === 'function') {
            onBookingCreated(pendingData);
          }
        }

        localStorage.removeItem('pending_rzp_booking');
      } catch (err) {
        console.warn('Pending booking recovery skipped:', err);
      }
    };

    recoverPendingBooking();
  }, [onBookingCreated]);

  useEffect(() => {
    if (!isOpen) return;

    const checkAuthAndFetchData = async () => {
      try {
        const currentUser = auth.currentUser;

        if (!currentUser) {
          onClose();
          window.dispatchEvent(new CustomEvent('open-login-modal'));
          return;
        }

        const userId = currentUser.uid;
        try {
          const docRef = doc(db, 'profiles', userId);
          const docSnap = await getDoc(docRef);

          if (docSnap.exists()) {
            const data = docSnap.data();
            setFormData((prev) => ({
              ...prev,
              name: data.name || currentUser.displayName || '',
              phone: data.phone || currentUser.phoneNumber || '',
            }));
            setUserGamerPoints(parseInt(data.gamer_points, 10) || 0);
            setUserRedeemableDiamonds(parseFloat(data.redeemable_diamonds) || 0);
          } else {
            setFormData((prev) => ({
              ...prev,
              name: currentUser.displayName || '',
              phone: currentUser.phoneNumber || '',
            }));
          }
        } catch (profileError) {
          console.warn('Firestore profile fetch error:', profileError);
        }
      } catch (authError) {
        console.warn('Auth session error:', authError);
      }
    };

    checkAuthAndFetchData();
  }, [isOpen, onClose]);

  useEffect(() => {
    if (selectedCategory === 'PS5' && selectedGame === 'GTA 6') {
      setSelectedTeam('1 Player');
    }
  }, [selectedGame, selectedCategory]);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentMinutes(now.getHours() * 60 + now.getMinutes());
    }, 30000);

    return () => clearInterval(timer);
  }, []);

  if (!isOpen) return null;

  const currentStation = stations.find((s) => s.id === selectedCategory);

  const rawTotalAmount = calculateBookingPrice({
    stations,
    selectedCategory,
    selectedScreen,
    selectedTeam,
    selectedGame,
    startTime,
    endTime,
  });

  const handleDateChange = (newDate) => {
    setBookingDate(newDate);
    setStartTime(null);
    setEndTime(null);
    setShowEndPicker(false);
  };

  const handleNameChange = (e) => {
    const rawValue = e.target.value.replace(/[^a-zA-Z\s]/g, '');
    setFormData((prev) => ({ ...prev, name: rawValue }));
  };

  const handlePhoneChange = (e) => {
    const rawValue = e.target.value.replace(/[^0-9+\-\s]/g, '');
    if (rawValue.length <= 20) {
      setFormData((prev) => ({ ...prev, phone: rawValue }));
    }
  };

  const isNameValid = formData.name.trim().length >= 2;
  const isPhoneValid = formData.phone.trim().replace(/[\s+\-]/g, '').length >= 7;

  const handleConfirmBooking = async ({ paymentMethod, finalPayAmount }) => {
    setErrorMessage('');

    if (!isNameValid || !isPhoneValid) {
      setErrorMessage('Kripya apna naam aur valid mobile number bharein.');
      return;
    }

    if (paymentMethod === 'diamonds' && userRedeemableDiamonds < finalPayAmount) {
      setErrorMessage(
        `Aapke paas पर्याप्त diamonds nahi hain! Aapke paas ${userRedeemableDiamonds} hain, lekin ${finalPayAmount} chahiye.`
      );
      return;
    }

    const bookingId = `STR-${Math.floor(1000 + Math.random() * 9000)}`;
    const timeSlotString = `${minutesToTimeString(startTime)}\n${minutesToTimeString(endTime)}`;
    const now = new Date();
    const createdTimeString = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    let userEmail = '';
    let currentUserId = null;
    try {
      const currentUser = auth.currentUser;
      userEmail = currentUser?.email || '';
      currentUserId = currentUser?.uid || null;
    } catch (e) {
      console.warn('Auth warning:', e);
    }

    const bookingPrice = typeof finalPayAmount === 'number' ? finalPayAmount : rawTotalAmount;
    const isOnlinePayment = paymentMethod === 'razorpay' || paymentMethod === 'upi';
    const dbBookingPrice = isOnlinePayment ? Math.max(0, bookingPrice - 10) : bookingPrice;

    const executeBookingSave = async (transactionId) => {
      setIsSubmitting(true);
      const bookingDetails = {
        id: bookingId,
        user_id: currentUserId,
        name: formData.name.trim(),
        customer_name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: userEmail,
        utr: transactionId,
        payment_method: paymentMethod,
        bookingDate,
        category: selectedCategory,
        station_id: selectedCategory,
        screen: currentStation?.hasScreens ? selectedScreen : '',
        team: currentStation?.multiplayer ? selectedTeam : '1 Player',
        selectedGame: selectedGame || 'Standard',
        duration: formatDurationText(endTime - startTime),
        slot: timeSlotString,
        slot_time: timeSlotString,
        price: bookingPrice,
        created_time: createdTimeString,
        status: 'CONFIRMED',
        createdAt: serverTimestamp(),
      };

      try {
        await setDoc(doc(db, 'bookings', bookingId), bookingDetails, { merge: true });
        localStorage.removeItem('pending_rzp_booking');

        if (currentUserId) {
          let newGamerPoints = userGamerPoints;
          let newRedeemableDiamonds = userRedeemableDiamonds;

          const roundAmt = (val) => Math.round((Number(val) || 0) * 100) / 100;

          if (paymentMethod === 'diamonds') {
            newRedeemableDiamonds = roundAmt(Math.max(0, userRedeemableDiamonds - bookingPrice));
            newGamerPoints = userGamerPoints + Math.floor(bookingPrice / 10);
          } else {
            const upiEarned = roundAmt(bookingPrice * 0.05);
            newGamerPoints = userGamerPoints + Math.floor(bookingPrice / 10);
            newRedeemableDiamonds = roundAmt(userRedeemableDiamonds + upiEarned);
          }

          const userDocRef = doc(db, 'profiles', currentUserId);
          await updateDoc(userDocRef, {
            gamer_points: newGamerPoints,
            redeemable_diamonds: newRedeemableDiamonds,
            updated_at: new Date().toISOString(),
          });

          setUserGamerPoints(newGamerPoints);
          setUserRedeemableDiamonds(newRedeemableDiamonds);
        }

        if (typeof onBookingCreated === 'function') onBookingCreated(bookingDetails);
        setConfirmedBookingDetails(bookingDetails);
        setPaymentStep(3);
      } catch (error) {
        console.error('Firestore Booking error:', error);
        setErrorMessage('Connection failed. Kripya apna internet check karke dobara koshish karein.');
      } finally {
        setIsSubmitting(false);
      }
    };

    if (paymentMethod === 'razorpay' || paymentMethod === 'upi') {
      const razorpayKeyId = import.meta.env.VITE_RAZORPAY_KEY_ID;

      if (!razorpayKeyId) {
        setErrorMessage('Razorpay Key ID missing in environment configuration.');
        return;
      }

      const pendingPayload = {
        id: bookingId,
        user_id: currentUserId,
        name: formData.name.trim(),
        customer_name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: userEmail,
        payment_method: paymentMethod,
        bookingDate,
        category: selectedCategory,
        station_id: selectedCategory,
        screen: currentStation?.hasScreens ? selectedScreen : '',
        team: currentStation?.multiplayer ? selectedTeam : '1 Player',
        selectedGame: selectedGame || 'Standard',
        duration: formatDurationText(endTime - startTime),
        slot: timeSlotString,
        slot_time: timeSlotString,
        price: bookingPrice,
        created_time: createdTimeString,
        status: 'CONFIRMED',
      };

      try {
        localStorage.setItem('pending_rzp_booking', JSON.stringify(pendingPayload));
      } catch (storageErr) {
        console.warn('localStorage write warning:', storageErr);
      }

      const options = {
        key: razorpayKeyId,
        amount: Math.round(bookingPrice * 100),
        currency: 'INR',
        name: "Stranger's Gaming Cafe",
        description: `Booking - ${selectedCategory} (${selectedGame === 'GTA 6' ? 'GTA VI Launch' : 'Standard'})`,
        image: '/favicon.ico',
        notes: {
          bookingId: String(bookingId),
          userId: String(currentUserId || ''),
          customerName: String(formData.name.trim()),
          phone: String(formData.phone.trim()),
          bookingDate: String(bookingDate),
          category: String(selectedCategory),
          screen: String(currentStation?.hasScreens ? selectedScreen : ''),
          team: String(currentStation?.multiplayer ? selectedTeam : '1 Player'),
          selectedGame: String(selectedGame || 'Standard'),
          duration: String(formatDurationText(endTime - startTime)),
          slot: String(timeSlotString),
        },
        handler: async function (response) {
          await executeBookingSave(response.razorpay_payment_id);
        },
        prefill: {
          name: formData.name.trim(),
          email: userEmail,
          contact: formData.phone.trim(),
        },
        theme: {
          color: '#ccff00',
          backdrop_color: 'rgba(10, 10, 12, 0.9)',
        },
        modal: {
          escape: true,
          backdropclose: false,
          animation: true,
          handleback: true,
          ondismiss: function () {
            setIsSubmitting(false);
          },
        },
      };

      if (window.Razorpay) {
        try {
          const rzp = new window.Razorpay(options);
          rzp.open();
        } catch (err) {
          console.error('Razorpay open error:', err);
          setErrorMessage('Razorpay failed to initialize. Please check your key.');
        }
      } else {
        setErrorMessage('Razorpay SDK failed to load. Kripya page refresh karein.');
      }
    } else {
      await executeBookingSave(`DIAMOND_SPEND_${bookingPrice}`);
    }
  };

  const handleModalClose = () => {
    setPaymentStep(1);
    setFormData({ name: '', phone: '', utr: '' });
    setStartTime(null);
    setEndTime(null);
    setShowEndPicker(false);
    setConfirmedBookingDetails(null);
    setBookingDate(getTodayDateString());
    setSelectedGame('Standard');
    setErrorMessage('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[10000] bg-[#0a0a0c] overflow-y-auto w-full min-h-screen font-sans">
      <div className="w-full max-w-xl mx-auto px-4 py-6 sm:px-6 min-h-screen flex flex-col justify-start">
        {/* Top Header Bar */}
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-white/10 sticky top-0 bg-[#0a0a0c]/95 backdrop-blur-md z-40 pt-2">
          <div>
            <span className="text-[10px] font-mono text-[#ccff00] uppercase tracking-widest font-bold block">
              {paymentStep === 1
                ? 'STEP 1 OF 2: SLOT SELECTION'
                : paymentStep === 2
                  ? 'STEP 2 OF 2: SECURE CHECKOUT'
                  : 'BOOKING CONFIRMATION'}
            </span>
            <h2 className="text-lg sm:text-xl font-black font-orbitron text-white tracking-wide uppercase mt-0.5">
              {paymentStep === 1
                ? 'SELECT TIMINGS & RIG'
                : paymentStep === 2
                  ? 'COMPLETE PAYMENT'
                  : 'BOOKING SUMMARY'}
            </h2>
          </div>

          <button
            onClick={handleModalClose}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 text-zinc-300 hover:text-black hover:bg-[#ccff00] transition-all cursor-pointer font-bold shrink-0 shadow-[0_0_15px_rgba(204,255,0,0.3)]"
            aria-label="Close booking page"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {paymentStep === 1 && (
          <div className="w-full">
            <BookingAvailability
              bookingDate={bookingDate}
              setBookingDate={handleDateChange}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              selectedScreen={selectedScreen}
              setSelectedScreen={setSelectedScreen}
              selectedTeam={selectedTeam}
              setSelectedTeam={setSelectedTeam}
              selectedGame={selectedGame}
              setSelectedGame={setSelectedGame}
              startTime={startTime}
              setStartTime={setStartTime}
              endTime={endTime}
              setEndTime={setEndTime}
              showEndPicker={showEndPicker}
              setShowEndPicker={setShowEndPicker}
              currentMinutes={currentMinutes}
              bookedSlots={bookedSlots}
              stations={stations}
              maxCapacities={maxCapacities}
              currentStation={currentStation}
              formatDurationText={formatDurationText}
              minutesToTimeString={minutesToTimeString}
              totalAmount={rawTotalAmount}
              onNext={() => setPaymentStep(2)}
            />
          </div>
        )}

        {paymentStep === 2 && (
          <div className="w-full">
            <BookingPayment
              bookingDate={bookingDate}
              selectedCategory={selectedCategory}
              selectedScreen={selectedScreen}
              selectedTeam={selectedTeam}
              selectedGame={selectedGame}
              currentStation={currentStation}
              startTime={startTime}
              endTime={endTime}
              totalAmount={rawTotalAmount}
              userRedeemableDiamonds={userRedeemableDiamonds}
              formatDurationText={formatDurationText}
              minutesToTimeString={minutesToTimeString}
              formData={formData}
              handleNameChange={handleNameChange}
              handlePhoneChange={handlePhoneChange}
              isNameValid={isNameValid}
              isPhoneValid={isPhoneValid}
              errorMessage={errorMessage}
              isSubmitting={isSubmitting}
              onBack={() => setPaymentStep(1)}
              onConfirm={handleConfirmBooking}
            />
          </div>
        )}

        {paymentStep === 3 && confirmedBookingDetails && (
          <div className="text-center py-4 w-full font-sans">
            <div className="w-20 h-20 bg-[#ccff00]/15 text-[#ccff00] border-2 border-[#ccff00] rounded-full flex items-center justify-center mx-auto mb-4 shadow-[0_0_25px_rgba(204,255,0,0.5)] animate-bounce">
              <CheckCircle2 className="w-12 h-12" />
            </div>

            <h3 className="text-2xl font-black font-orbitron text-white uppercase tracking-wider">
              BOOKING SUCCESSFUL!
            </h3>

            <p className="text-xs text-zinc-400 mt-1 font-mono">
              Show this ID at the cafe counter to access your station.
            </p>

            <div className="mt-5 p-3.5 rounded-2xl bg-[#ccff00]/10 border border-[#ccff00]/40 inline-flex items-center gap-3 shadow-[0_0_20px_rgba(204,255,0,0.2)]">
              <span className="text-xs font-mono text-zinc-400 font-bold">BOOKING ID:</span>
              <span className="text-lg font-black font-orbitron text-[#ccff00] tracking-widest">
                {confirmedBookingDetails.id}
              </span>
            </div>

            <div className="mt-5 p-4 rounded-2xl bg-[#12131a] border border-white/10 text-left space-y-3 font-mono text-xs shadow-inner">
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="text-zinc-400 uppercase">Status:</span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase font-orbitron bg-emerald-950/80 border border-emerald-500/40 text-emerald-300">
                  {confirmedBookingDetails.status || 'CONFIRMED'}
                </span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="text-zinc-400 uppercase">Booking Date:</span>
                <span className="text-white font-bold">{confirmedBookingDetails.bookingDate}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="text-zinc-400 uppercase">Booked At (Time):</span>
                <span className="text-cyan-300 font-mono font-bold">
                  {confirmedBookingDetails.created_time || 'Just now'}
                </span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="text-zinc-400 uppercase">Customer Name:</span>
                <span className="text-white font-bold">{confirmedBookingDetails.name}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="text-zinc-400 uppercase">Phone Number:</span>
                <span className="text-zinc-200">{confirmedBookingDetails.phone}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="text-zinc-400 uppercase">Station / Platform:</span>
                <span className="text-amber-300 font-bold">
                  {confirmedBookingDetails.category} {confirmedBookingDetails.screen ? `(${confirmedBookingDetails.screen})` : ''}
                </span>
              </div>
              {confirmedBookingDetails.selectedGame && (
                <div className="flex justify-between border-b border-white/10 pb-2">
                  <span className="text-zinc-400 uppercase">Game / Edition:</span>
                  <span className="text-[#ccff00] font-bold font-orbitron">{confirmedBookingDetails.selectedGame}</span>
                </div>
              )}
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="text-zinc-400 uppercase">Reserved Slot Time:</span>
                <span className="text-red-400 font-bold whitespace-pre-line text-right">{confirmedBookingDetails.slot}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="text-zinc-400 uppercase">Duration / Team:</span>
                <span className="text-purple-300">
                  {confirmedBookingDetails.duration} {confirmedBookingDetails.team ? `• ${confirmedBookingDetails.team}` : ''}
                </span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span className="text-zinc-400 uppercase">Transaction UTR / Ref:</span>
                <span className="text-purple-300 font-mono font-bold tracking-wider break-all text-right max-w-[200px]">
                  {confirmedBookingDetails.utr}
                </span>
              </div>
              <div className="flex justify-between pt-1 text-sm font-bold font-orbitron">
                <span className="text-zinc-300 uppercase">Total Amount Paid:</span>
                <span className="text-[#ccff00]">
                  ₹{confirmedBookingDetails.price}
                </span>
              </div>
            </div>

            <button
              onClick={handleModalClose}
              className="mt-6 w-full py-4 rounded-2xl bg-[#ccff00] hover:bg-[#b8e600] text-black font-orbitron font-black text-xs uppercase tracking-widest shadow-[0_0_25px_rgba(204,255,0,0.4)] cursor-pointer transition-all active:scale-95"
            >
              DONE & CLOSE
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingModal;