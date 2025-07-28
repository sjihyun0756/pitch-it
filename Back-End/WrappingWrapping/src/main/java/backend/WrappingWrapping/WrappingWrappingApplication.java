package backend.WrappingWrapping;

import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class WrappingWrappingApplication {

	public static void main(String[] args) {
		Dotenv dotenv = Dotenv.configure().ignoreIfMissing().load();

		System.setProperty("GOOGLE_CALLBACK_URL", dotenv.get("GOOGLE_CALLBACK_URL"));
		System.setProperty("GOOGLE_CLIENT_ID", dotenv.get("GOOGLE_CLIENT_ID"));
		System.setProperty("GOOGLE_CLIENT_SECRET", dotenv.get("GOOGLE_CLIENT_SECRET"));
		System.setProperty("JWT_KEY", dotenv.get("JWT_KEY"));

		SpringApplication.run(WrappingWrappingApplication.class, args);
	}
}