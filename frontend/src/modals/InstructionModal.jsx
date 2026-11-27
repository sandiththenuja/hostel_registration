import Modal from "../components/Modal";
import { useNavigate } from "react-router-dom";

export default function InstructionModal({ open, onClose }) {
  const navigate = useNavigate()

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="How registration works"
      footer={
        <button
          type="button"
          onClick={onClose}
          className="btn-primary"
        >
          Got it
        </button>
      }
    >
      <ol className="list-decimal list-inside space-y-3 text-slate-700">
        <li>
          <strong>Pick a floor and room.</strong> Each floor shows its rooms
          and how many slots are still open. Rooms marked{" "}
          <span className="badge bg-rose-100 text-rose-700">Full</span> can't be
          selected.
        </li>
        <li>
          <strong>Enter member details.</strong> For each slot you want to
          register, provide the member's name, E-number{" "}
          <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">
            E/XX/YYY
          </code>
           and mobile number{" "}
          <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">
            +94XXXXXXXXX
          </code>
          .
        </li>
        <li>
          <strong>You can book fewer than the room's capacity.</strong> Leave
          empty slots blank and another member can fill them later.
        </li>
        <li>
          <strong>Member is being filled.</strong> If another user is filling the room space where you were going to fill, kindly pick another room or reload again after the status disappers to check any empty slots in the same room
        </li>
        <li>
          <strong>Check registration.</strong> Check on {" "}
          <span onClick={() => navigate('/view')} className="text-blue-500 hover:underline cursor-pointer">View Registrations</span> 
          {" "} page to confirm your registration.
        </li>
      </ol>

      <div className="mt-4 rounded-lg bg-amber-50 border border-amber-200 p-3 text-amber-800 text-xs">
        ⚠️ The registered slots <strong>cannot be changed later</strong>. Double-check
        the E-numbers and mobile numbers before confirming.
      </div>

      <div className="my-3">
        <p className="text-md text-slate-700">If any problem occured, <a href="mailto:sandiththenuja2005@gmail.com" className="font-bold text-blue-500 hover:underline">Click Here</a> to inform through an email.</p>
      </div>
    </Modal>
  );
}