'use client';

export default function ExclusionPolicyPage() {
  return (
    <div className="p-3 lg:p-5">
      <div className="rounded-lg border border-gray-200 bg-white p-5 text-xs leading-relaxed text-gray-800 shadow-sm space-y-3">
        <h1 className="text-sm font-bold text-gray-900">Self Exclusion</h1>

        <div>
          <h2 className="font-bold text-gray-900">What is a Self-Exclusion?</h2>
          <p>
            Self-exclusion is a facility that the Site offers to help those customers who feel that their gambling is out of control
            and want us to help them stop. By entering into a self-exclusion agreement with the Site, you will be prevented from using your Account
            for a specific period, as determined by you, of between 6 months and 5 years.
          </p>
        </div>

        <div>
          <h2 className="font-bold text-gray-900">How to self-exclude from the Site</h2>
          <p>
            If at any time you wish to exclude yourself from use of the Site, you must submit this request by email to support@lotus777.com.
            Please inform us of the period for which you wish to self-exclude. The minimum is <strong>6 months</strong> and the <strong>maximum is 5 years</strong>.
            If you request self-exclusion but do not specify a period, we will exclude you for the minimum period of <strong>six months</strong>.
          </p>
        </div>

        <div>
          <h2 className="font-bold text-gray-900">How soon after requesting a self-exclusion will it be activated?</h2>
          <p>
            We will endeavor to apply your exclusion as soon as practically possible. Normally, we will be able to reset your password to prevent you accessing the Site within <strong>24 hours</strong> of your request.
          </p>
        </div>

        <div>
          <h2 className="font-bold text-gray-900">What happens if I self-exclude?</h2>
          <ol className="list-decimal pl-5 space-y-0.5 mt-1">
            <li>Prevent any marketing material being forwarded to you;</li>
            <li>Remove you from any marketing databases operated by us;</li>
            <li>Suspend your activity by canceling your ability to access the Site for the period requested by you;</li>
            <li>Permanently close your Customer Account if instructed to do so by you, and return all funds owed to you to your nominated bank account.</li>
          </ol>
        </div>

        <div>
          <h2 className="font-bold text-gray-900">Can I re-activate my Account or open a new Account during the self-exclusion period?</h2>
          <p>
            Accounts that have been self-excluded cannot be reactivated under any circumstances until the expiry of the self-exclusion period.
            During the period of your exclusion, you must not attempt to re-open any existing Account(s) or seek to open any new Accounts.
          </p>
        </div>

        <div>
          <h2 className="font-bold text-gray-900">If I would like to re-activate my Account, is this possible?</h2>
          <p>
            At the end of the self-exclusion period, you must contact us in person and confirm such intention in writing.
            If it is decided to permit you to re-open your Account, you should be aware that a <strong>24-hour</strong> waiting period will be imposed prior to the Account being available for use.
          </p>
        </div>
      </div>
    </div>
  );
}
