import { jest } from '@jest/globals';
function fakeUser(id,password,recoveryPin){
 return {_id:id,role:'patient',name:id,loginIdentifier:id,password,isActive:true,_recoveryPin:recoveryPin,
 failedLoginAttempts:0,lockUntil:null,
 async compareRecoveryPin(c){return c===this._recoveryPin;},
 async matchPassword(p){return p===this.password;},
 async recordFailedLogin(){this.failedLoginAttempts++; if(this.failedLoginAttempts>=5)this.lockUntil=new Date(Date.now()+900000); await this.save();},
 async resetLoginAttempts(){this.failedLoginAttempts=0;this.lockUntil=null;await this.save();},
 async save(){ if(this.recoveryPin){this._recoveryPin=this.recoveryPin;this.recoveryPin=undefined;} return this; },
 toJSON(){return {_id:this._id,role:this.role};}};
}
let current;
const chain=(u)=>({select:()=>Promise.resolve(u)});
jest.unstable_mockModule('../models/User.js',()=>({default:{
 findOne:()=>chain(current), findById:()=>chain(current),
 isUserLocked:async(u)=>Boolean(u.lockUntil&&u.lockUntil.getTime()>Date.now())}}));
const auth=await import('../services/authService.js');
describe('personal recovery PIN',()=>{
 test('users can set own custom 4-6 digit PIN in Settings (duplicates allowed)',async()=>{
   current=fakeUser('a','Pass1234','1111');
   await auth.changeRecoveryPin(current,'Pass1234','4321');
   expect(current._recoveryPin).toBe('4321');
   const other=fakeUser('b','Pass1234','9999'); current=other;
   await auth.changeRecoveryPin(other,'Pass1234','4321'); // same PIN as user a: allowed
   expect(other._recoveryPin).toBe('4321');
 });
 test('recover with identifier+PIN updates password via save()',async()=>{
   current=fakeUser('p2','1234','123456');
   const r=await auth.recoverPassword({identifier:'p2',recoveryPin:'123456',newPassword:'NewPass1'});
   expect(r.message).toMatch(/Password changed successfully/);
   expect(current.password).toBe('NewPass1');
   expect(await current.matchPassword('NewPass1')).toBe(true);
 });
 test('wrong PIN 5 times locks account; PIN login works',async()=>{
   current=fakeUser('p1','1234','44455');
   const ok=await auth.loginWithPin('p1','44455',null);
   expect(ok.accessToken).toBeTruthy();
   for(let i=0;i<5;i++)
     await expect(auth.recoverPassword({identifier:'p1',recoveryPin:'0000',newPassword:'NewPass1'})).rejects.toThrow(/Invalid Recovery PIN/);
   await expect(auth.recoverPassword({identifier:'p1',recoveryPin:'44455',newPassword:'NewPass1'})).rejects.toThrow(/locked/);
 });
});
