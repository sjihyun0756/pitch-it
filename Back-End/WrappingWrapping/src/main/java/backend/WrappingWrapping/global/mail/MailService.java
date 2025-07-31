package backend.WrappingWrapping.global.mail;

import backend.WrappingWrapping.response.exception.GeneralException;
import backend.WrappingWrapping.response.status.ErrorStatus;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;


@Service
@RequiredArgsConstructor
public class MailService {
    private final JavaMailSender mailSender;

    public void sendMeetingInvitation(String toEmail, String meetingUrl, String meetingTitle, String scheduledTime) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(toEmail);
            helper.setSubject("[회의 알림] " + meetingTitle + " 참여 링크");
            helper.setText(
                    "<h3>안녕하세요!</h3>" +
                            "<p><b>" + meetingTitle + "</b> 회의가 곧 시작됩니다.</p>" +
                            "<p>시작 시간: " + scheduledTime + "</p>" +
                            "<p>회의 참여 링크: <a href=\"" + meetingUrl + "\">" + meetingUrl + "</a></p>",
                    true
            );

            mailSender.send(message);
        } catch (MessagingException e) {
            throw new GeneralException(ErrorStatus.MAIL_SEND_FAIL);
        }
    }
}
