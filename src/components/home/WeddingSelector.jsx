const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun',
  'Jul','Aug','Sep','Oct','Nov','Dec'];

const WeddingSelector = ({ myWedding, guestWeddings, selectedWeddingId, onSelect }) => {
  if (guestWeddings.length === 0) return null;

  const allOptions = [
    // Apni wedding
    ...(myWedding ? [{
      weddingId: myWedding._id,
      label: 'My Wedding',
      sub: `${myWedding.groomName || 'Groom'} & ${myWedding.brideName || 'Bride'}`,
      isOwn: true,
      ownerPhoto: null,
    }] : []),
    // Guest weddings
    ...guestWeddings.map(w => ({
      weddingId: w.weddingId,
      label: w.ownerName + "'s Wedding",
      sub: `${w.groomName || 'Groom'} & ${w.brideName || 'Bride'}`,
      isOwn: false,
      ownerPhoto: w.ownerPhoto,
      date: w.marriageDay && w.marriageMonth
        ? `${parseInt(w.marriageDay)} ${MONTHS[parseInt(w.marriageMonth)-1]} ${w.marriageYear}`
        : null,
    })),
  ];

  return (
    <div className="glass-card rounded-2xl p-5 mb-2">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-full gold-grad flex items-center justify-center flex-shrink-0">
          <span className="text-sm">👁️</span>
        </div>
        <div>
          <h3 className="font-display text-lg font-bold text-gray-800">View Wedding</h3>
          <p className="text-xs text-gray-400 font-ui">You have access to multiple weddings</p>
        </div>
      </div>

      <div className="grid gap-2">
        {allOptions.map(opt => (
          <button
            key={opt.weddingId}
            onClick={() => onSelect(opt.weddingId, opt.isOwn)}
            className={`w-full flex items-center gap-3 p-3.5 rounded-xl border-2 transition-all text-left ${
              selectedWeddingId === opt.weddingId
                ? 'border-amber-400 bg-amber-50'
                : 'border-transparent bg-white/60 hover:border-pink-200 hover:bg-pink-50/50'
            }`}
          >
            {/* Avatar */}
            <div className="w-11 h-11 rounded-full overflow-hidden flex-shrink-0 border-2 border-amber-200 flex items-center justify-center bg-amber-50">
              {opt.ownerPhoto
                ? <img src={opt.ownerPhoto} className="w-full h-full object-cover" alt=""/>
                : <span className="text-xl">{opt.isOwn ? '👑' : '💍'}</span>
              }
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-800 font-ui text-sm truncate">{opt.label}</p>
              <p className="text-xs text-gray-500 font-elegant truncate">{opt.sub}</p>
              {opt.date && (
                <p className="text-xs text-amber-600 font-ui mt-0.5">{opt.date}</p>
              )}
            </div>

            {/* Selected indicator */}
            {selectedWeddingId === opt.weddingId && (
              <div className="w-5 h-5 rounded-full bg-amber-400 flex items-center justify-center flex-shrink-0">
                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/>
                </svg>
              </div>
            )}

            {/* Badge */}
            <span className={`text-xs px-2 py-0.5 rounded-full font-ui font-semibold flex-shrink-0 ${
              opt.isOwn
                ? 'bg-amber-100 text-amber-700'
                : 'bg-rose-100 text-rose-600'
            }`}>
              {opt.isOwn ? 'Owner' : 'Guest'}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default WeddingSelector;
