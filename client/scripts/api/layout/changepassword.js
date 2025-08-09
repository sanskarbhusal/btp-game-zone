
    const form = document.getElementById("passwordForm");

    form.addEventListener("submit", async(e)=>{
        e.preventDefault();
        clearErrors();

        const oldpwd = document.getElementById("currentPassword").value.trim();
        console.log("hello");
        const newpwd = document.getElementById("newPassword").value.trim();
        const confirmpwd = document.getElementById("confirmPassword").value.trim();

        let hasError = false;

        if(!oldpwd){
            setError("currentPassword_error", "Current password is required");
            hasError=true;
        }

        if(!newpwd){
            setError("newPassword_error", "New password is required");
            hasError=true;
        }else if(newpwd.length < 8){
            setError("newPassword_error", "New password must be at least 8 characters long");
            hasError=true;
            console.log("new password must be at least 8 characters long");
        }

        if(!confirmpwd){
            setError("confirmPassword_error", "Confirm password is required");
            console.log("confirm password is required");
            hasError=true;
        }else if (newpwd !== confirmpwd) {
            setError("confirmPassword_error", "Passwords do not match");
            hasError=true;
        }

        if(hasError) return;

        try{
            const response = await fetch(`${window.btp_config.BTP_API_URL}/api/user/updatepwd`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "auth-token": localStorage.getItem("auth-token"),
                },
                body: JSON.stringify({oldpwd, newpwd}),
            });

            const data = await response.json();

            if (response.ok){
                alert(data.message || "Password updated successfully.");
                form.reset();
            }
            else{
                alert(data.message || "Failed to update password.");
            }
        } catch (error) {
            console.error("Error updating password:", error);
            alert("An error occurred while updating the password. Please try again.");
        }
    });

    function setError(id, message){
        const el = document.getElementById(id);
        console.log("seeting error");
        if(el) {
            el.textContent = message;
            el.style.display = message ? "block" : "none";
        }
    }

    function clearErrors(){
        setError("currentPassword_error", "");
        setError("newPassword_error", "");
        setError("confirmPassword_error", "");
    }
