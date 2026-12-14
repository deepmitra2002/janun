export function ReferenceLoading({bn,grid=false}:{bn:boolean;grid?:boolean}){
 return <div className={grid?'library-grid pending-reference':'quick-answer pending-reference'} role="status"><strong>{bn?'তথ্য লোড হচ্ছে…':'Loading information…'}</strong><div className="quick-grid">{[1,2,3,4].map(i=><div key={i}><i/><i/><i/></div>)}</div></div>
}
