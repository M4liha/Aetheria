<?php $title = "Register"; require 'includes/header.php'; ?>
    
    <h1>Register</h1>

    <form action="register.php" method="post">
        
        <label for="fname">First Name</label>
        <input type="text" name="fname" id="fname" required>

        <label for="lname">Last Name</label>
        <input type="text" name="lname" id="lname" required>

        <label for="email">Email</label>
        <input type="email" name="email" id="email" required>

        <label for="password">Password</label>
        <input type="password" name="password" id="password" required>

        <label for="confirmPassword">Confirm Password</label>
        <input type="password" name="confirmPassword" id="confirmPassword" required>

        <button type="submit">Register</button>
    </form>
    
    <p>Already have an account?</p>
    <a href="login.php">Log in</a>

    <?php require __DIR__ . '/includes/footer.php'; ?>

</body>
</html>