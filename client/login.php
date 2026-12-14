<?php $title = "Log in"; require 'includes/header.php'; ?>

    <form action="login.php" method="post">

        <label for="email">Email</label>
        <input type="email" name="email" id="email" placeholder="email@gmail.com" required>
        
        <label for="password">Password</label>
        <input type="password" name="password" id="password" placeholder="password" required>

        <button type="submit">Log in</button>

    </form>

    <h2>Don't have an account?</h2>
    
    <a href="register.php">Register</a>

    <?php require __DIR__ . '/includes/footer.php'; ?>
    
</body>
</html>