const MONTHS = ['January','February','March','April','May','June',
  'July','August','September','October','November','December'];

const HeroSection = ({ wedding }) => {
  const dateStr = wedding?.marriageDay && wedding?.marriageMonth && wedding?.marriageYear
    ? `${MONTHS[parseInt(wedding.marriageMonth)-1]} ${parseInt(wedding.marriageDay)}, ${wedding.marriageYear}`
    : 'Wedding date not set yet ✏️';

  // Co-owners names — agar wedding mein hain
  const coOwners = wedding?.coOwners || [];

  return (
    <section id="home" className="text-center py-6">
      <div className="glass-card rounded-3xl p-8 md:p-14 relative overflow-hidden">
        <svg className="dec-corner c-tl" viewBox="0 0 60 60" fill="none">
          <path d="M0 60V30C0 13.43 13.43 0 30 0H60" stroke="#C9A961" strokeWidth="2"/>
          <circle cx="30" cy="30" r="4" fill="#C9A961"/>
        </svg>
        <svg className="dec-corner c-tr" viewBox="0 0 60 60" fill="none">
          <path d="M0 60V30C0 13.43 13.43 0 30 0H60" stroke="#C9A961" strokeWidth="2"/>
          <circle cx="30" cy="30" r="4" fill="#C9A961"/>
        </svg>
        <svg className="dec-corner c-bl" viewBox="0 0 60 60" fill="none">
          <path d="M0 60V30C0 13.43 13.43 0 30 0H60" stroke="#C9A961" strokeWidth="2"/>
          <circle cx="30" cy="30" r="4" fill="#C9A961"/>
        </svg>
        <svg className="dec-corner c-br" viewBox="0 0 60 60" fill="none">
          <path d="M0 60V30C0 13.43 13.43 0 30 0H60" stroke="#C9A961" strokeWidth="2"/>
          <circle cx="30" cy="30" r="4" fill="#C9A961"/>
        </svg>

        <div className="relative z-10">
          <p className="font-elegant text-lg text-amber-700 tracking-widest mb-4 uppercase">
            The Wedding Of
          </p>

          {/* Main couple */}
          <h1 className="font-display text-4xl md:text-6xl font-bold mb-2">
            <span className="text-gray-800">{wedding?.groomName || 'Groom'}</span>
            <span className="text-rose-400 mx-3 font-cursive" style={{fontSize:'1.3em'}}>&</span>
            <span className="text-gray-800">{wedding?.brideName || 'Bride'}</span>
          </h1>

          <div className="w-28 h-1 gold-grad mx-auto rounded-full my-4"/>

          {/* Co-owners — dono bhai ki Saadi ek saath */}
          {coOwners.length > 0 && wedding?.coOwnerEnabled && (
            <div className="mb-4">
              <p className="font-elegant text-base text-gray-400 tracking-widest uppercase mb-2">
                Also Celebrating
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                {coOwners.map((co, i) => (
                  <div key={co._id || i}
                    className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-full px-4 py-2">
                    <div className="w-7 h-7 rounded-full overflow-hidden bg-amber-100 border-2 border-amber-300 flex-shrink-0">
                      {co.profilePhotoURL
                        ? <img src={co.profilePhotoURL} className="w-full h-full object-cover" alt=""/>
                        : <span className="w-full h-full flex items-center justify-center text-sm">👑</span>
                      }
                    </div>
                    <span className="font-elegant text-lg text-amber-800">{co.username}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="font-elegant text-2xl text-gray-500">{dateStr}</p>

          <div className="flex justify-center gap-4 mt-8">
            {[['💒','0s'],['💍','.5s'],['💐','1s']].map(([em,delay])=>(
              <div key={em} className="w-14 h-14 rounded-full pink-grad flex items-center justify-center floating"
                style={{animationDelay:delay}}>
                <span className="text-2xl">{em}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
